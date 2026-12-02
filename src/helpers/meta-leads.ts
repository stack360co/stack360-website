import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { UpdateItemCommand } from '@aws-sdk/client-dynamodb';
import { z } from 'zod';
import { envVars } from '@/config/env';
import { MTD_CLIENT_RANGES } from '@/constants/mtd-kit';
import { alertTeam, deliverLead } from '@/helpers/deliver-lead';
import { sendKitEmail } from '@/helpers/kit-email';
import { dynamo, isConditionFailure, sendAutoReply } from '@/helpers/lead-autoreply';
import { domainAge, emailType } from '@/helpers/lead-context';
import { type KeyValuePair, META_FORM_SOURCE, summarizeForm } from '@/helpers/markdown';

/**
 * Facebook and Instagram lead forms (the Meta plan's section 8.5; Waris's go-ahead of 2 Dec 2026).
 *
 * For each form sent, Meta posts a `leadgen` webhook to /api/leads/meta. It carries only IDs, so
 * the route checks Meta's signature, fetches the answers from the Graph API with the system user's
 * token, and sends the lead down the website forms' path: Mattermost and the sales@ email, with a
 * "Lead context" block. Form "kit-v1" is answered with the kit email, form "founding-v1" with the
 * usual "we got your message" reply; any other form is passed on with no email to the sender.
 *
 * Meta resends a webhook that didn't get a 200 (for up to about 36 hours), so each lead ID is logged
 * in the lead table (LEAD_AUTOREPLY_TABLE) and handled once.
 *
 * Never log the token or the app secret: error text passes through `safeReason` first.
 */

/** Graph API v26.0 was released on 29 July 2026 and stays available for about two years. */
const GRAPH_URL = 'https://graph.facebook.com/v26.0';
const LEAD_FIELDS =
  'created_time,field_data,form_id,ad_id,ad_name,adset_name,campaign_name,platform,is_organic';

/** Meta keeps leads for 90 days; the log of handled IDs lasts as long. */
const LEAD_MEMORY_SECONDS = 90 * 86_400;
/** A claim this old was cut off mid-way (no lead takes this long), so a retry may take over. */
const STALE_CLAIM_SECONDS = 120;

// ---------------------------------------------------------------------------------------------
// Checking that a request comes from Meta

/** Compares two secrets in constant time, whatever their lengths. */
export function sameSecret(given: string, expected: string): boolean {
  const digest = (value: string) => createHash('sha256').update(value).digest();
  return timingSafeEqual(digest(given), digest(expected));
}

/** Meta signs the raw body: `X-Hub-Signature-256: sha256=<HMAC-SHA256 with the app secret>`. */
export function hasValidSignature(rawBody: Buffer, header: string | null, appSecret: string) {
  const match = /^sha256=([a-f0-9]{64})$/i.exec(header?.trim() ?? '');
  if (!match) {
    return false;
  }
  const expected = createHmac('sha256', appSecret).update(rawBody).digest();
  return timingSafeEqual(Buffer.from(match[1], 'hex'), expected);
}

// ---------------------------------------------------------------------------------------------
// The webhook payload

/** Meta IDs are digits; anything else is refused before it goes into a Graph API path. */
const metaId = z
  .union([z.string(), z.number()])
  .transform(String)
  .pipe(z.string().regex(/^\d{1,32}$/));
const optionalId = metaId.optional().catch(undefined);

const leadgenChangeSchema = z.object({
  field: z.literal('leadgen'),
  value: z.object({
    leadgen_id: metaId,
    page_id: optionalId,
    form_id: optionalId,
    ad_id: optionalId,
    created_time: z.number().optional().catch(undefined),
  }),
});

export type LeadgenChange = z.infer<typeof leadgenChangeSchema>['value'];

const webhookSchema = z.object({
  object: z.string(),
  entry: z
    .array(
      z.object({
        id: optionalId,
        changes: z.array(z.unknown()).optional(),
      })
    )
    .max(500),
});

/**
 * The leads in a webhook, one per lead ID. Null when the body isn't a Meta webhook at all; empty
 * when it is one with nothing for us (another field, or another Page than META_PAGE_ID).
 */
export function leadgenChanges(payload: unknown, pageId?: string): LeadgenChange[] | null {
  const parsed = webhookSchema.safeParse(payload);
  if (!parsed.success) {
    return null;
  }
  if (parsed.data.object !== 'page') {
    return [];
  }
  const leads = new Map<string, LeadgenChange>();
  for (const entry of parsed.data.entry) {
    for (const change of entry.changes ?? []) {
      const lead = leadgenChangeSchema.safeParse(change);
      if (!lead.success) {
        continue;
      }
      const page = lead.data.value.page_id ?? entry.id;
      if (pageId && page !== pageId) {
        continue;
      }
      leads.set(lead.data.value.leadgen_id, lead.data.value);
    }
  }
  return [...leads.values()];
}

// ---------------------------------------------------------------------------------------------
// Fetching the lead from the Graph API

const optionalText = z.string().optional().catch(undefined);

const graphLeadSchema = z.object({
  id: metaId,
  created_time: optionalText,
  form_id: optionalId,
  ad_id: optionalId,
  ad_name: optionalText,
  adset_name: optionalText,
  campaign_name: optionalText,
  platform: optionalText,
  is_organic: z.boolean().optional().catch(undefined),
  field_data: z.array(z.unknown()).catch([]),
});

type GraphLead = z.infer<typeof graphLeadSchema>;

const answerSchema = z.object({
  name: z.string(),
  values: z.array(z.union([z.string(), z.number(), z.boolean()]).transform(String)).catch([]),
});

class MetaLeadError extends Error {}

/** A GET on the Graph API. The token goes in a header, never the URL. */
async function graphGet(path: string, fields: string): Promise<unknown> {
  const token = envVars.META_SYSTEM_USER_TOKEN?.trim();
  const appSecret = envVars.META_APP_SECRET?.trim();
  if (!token || !appSecret) {
    throw new MetaLeadError(
      'META_SYSTEM_USER_TOKEN or META_APP_SECRET is not set on the Amplify app.'
    );
  }
  // appsecret_proof ties the call to our app, so the token alone is no use to anyone else.
  const proof = createHmac('sha256', appSecret).update(token).digest('hex');
  const url = `${GRAPH_URL}/${path}?fields=${encodeURIComponent(fields)}&appsecret_proof=${proof}`;
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(6000),
    cache: 'no-store',
  });
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const error = (body as { error?: { type?: string; code?: number; message?: string } } | null)
      ?.error;
    const detail = error ? [error.type, error.code, error.message].filter(Boolean).join(' ') : '';
    throw new MetaLeadError(`Graph API returned ${response.status}${detail ? `: ${detail}` : ''}`);
  }
  return body;
}

async function fetchLead(leadId: string): Promise<GraphLead> {
  const parsed = graphLeadSchema.safeParse(await graphGet(leadId, LEAD_FIELDS));
  if (!parsed.success) {
    throw new MetaLeadError('The Graph API answered, but not with a lead.');
  }
  return parsed.data;
}

/** Form names ("kit-v1", "founding-v1"), kept while the server instance lives. */
const formNames = new Map<string, string>();

async function formName(formId: string): Promise<string | undefined> {
  const known = formNames.get(formId);
  if (known) {
    return known;
  }
  try {
    const parsed = z.object({ name: z.string() }).safeParse(await graphGet(formId, 'name'));
    if (parsed.success) {
      formNames.set(formId, parsed.data.name);
      return parsed.data.name;
    }
  } catch (error) {
    console.error(`Meta form ${formId}: name lookup failed: ${safeReason(error)}`);
  }
  return undefined;
}

// ---------------------------------------------------------------------------------------------
// Reading the answers

export type MetaFormKind = 'kit' | 'founding' | 'other';

/** Which format a lead gets, from the form's name, or the ad's name if the form's is unknown. */
export function formKind(form?: string, ad?: string): MetaFormKind {
  const name = (form ?? ad ?? '').toLowerCase();
  if (/\bfounding\b/.test(name)) {
    return 'founding';
  }
  if (/\bkit\b/.test(name)) {
    return 'kit';
  }
  return 'other';
}

export type MetaAnswers = {
  name?: string;
  email?: string;
  company?: string;
  role?: string;
  mtdClients?: string;
  /** Answers to any other question, labelled from its key. */
  extra: KeyValuePair[];
};

const keyOf = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');

/** One line of plain text, short enough for an email field. */
function answerText(values: string[]): string | undefined {
  const text = values
    // biome-ignore lint/suspicious/noControlCharactersInRegex: stripping control characters is the point
    .map((value) => value.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim())
    .filter(Boolean)
    .join(', ');
  return text ? text.slice(0, 200) : undefined;
}

/** "25_to_100" or "25 to 100" → the site's own wording, so both forms read the same. */
function mtdRange(value: string): string {
  const squash = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '');
  return MTD_CLIENT_RANGES.find((range) => squash(range) === squash(value)) ?? value;
}

function questionLabel(name: string): string {
  const words = name.replace(/[_\s]+/g, ' ').trim();
  const label = words.charAt(0).toUpperCase() + words.slice(1);
  return label.length > 80 ? `${label.slice(0, 79)}…` : label;
}

/**
 * Meta's standard questions have fixed keys (full_name, work_email, company_name, job_title...);
 * the forms' own questions are matched by what their key contains ("role", "mtd").
 */
export function mapAnswers(fieldData: unknown[]): MetaAnswers {
  const answers: MetaAnswers = { extra: [] };
  let firstName: string | undefined;
  let lastName: string | undefined;
  for (const item of fieldData) {
    const field = answerSchema.safeParse(item);
    if (!field.success) {
      continue;
    }
    const key = keyOf(field.data.name);
    const value = answerText(field.data.values);
    if (!value) {
      continue;
    }
    if (key === 'full_name' || key === 'name') {
      answers.name ??= value;
    } else if (key === 'first_name') {
      firstName = value;
    } else if (key === 'last_name') {
      lastName = value;
    } else if (key === 'work_email') {
      answers.email = value;
    } else if (key === 'email') {
      answers.email ??= value;
    } else if (/^(company|company_name|practice|practice_name|firm|firm_name)$/.test(key)) {
      answers.company ??= value;
    } else if (key === 'job_title' || key.includes('role')) {
      answers.role ??= value;
    } else if (key.includes('mtd')) {
      answers.mtdClients ??= mtdRange(value);
    } else {
      answers.extra.push({ label: questionLabel(field.data.name), value });
    }
  }
  answers.name ??= [firstName, lastName].filter(Boolean).join(' ') || undefined;
  return answers;
}

const PLATFORMS: Record<string, string> = {
  fb: 'Facebook',
  ig: 'Instagram',
  msgr: 'Messenger',
  an: 'Audience Network',
  wa: 'WhatsApp',
};

function withId(name: string | undefined, id: string | undefined): string | undefined {
  return name && id ? `${name} (${id})` : (name ?? id);
}

function isoTime(graphTime?: string, unixSeconds?: number): string | undefined {
  const date = graphTime ? new Date(graphTime) : unixSeconds ? new Date(unixSeconds * 1000) : null;
  return date && !Number.isNaN(date.getTime()) ? date.toISOString() : graphTime;
}

/**
 * The "Lead context" lines for a Meta lead, in the website's "Label: value" format. HQ's lead watch
 * reads "Found us via" for the source.
 */
function describeMetaLead({
  lead,
  change,
  form,
  email,
  domain,
}: {
  lead: GraphLead;
  change: LeadgenChange;
  form?: string;
  email?: string;
  domain?: string;
}): KeyValuePair[] {
  return [
    { label: 'Found us via', value: 'Meta Ads (Facebook/Instagram)' },
    {
      label: 'Platform',
      value: lead.platform && (PLATFORMS[lead.platform.toLowerCase()] ?? lead.platform),
    },
    { label: 'Organic', value: lead.is_organic ? 'yes (sent without an ad)' : undefined },
    { label: 'Campaign', value: lead.campaign_name },
    { label: 'Ad set', value: lead.adset_name },
    { label: 'Ad', value: withId(lead.ad_name, lead.ad_id ?? change.ad_id) },
    { label: 'Form', value: withId(form, lead.form_id ?? change.form_id) },
    { label: 'Meta lead ID', value: lead.id },
    { label: 'Sent at', value: isoTime(lead.created_time, change.created_time) },
    { label: 'Email', value: email ? emailType(email) : undefined },
    { label: 'Domain', value: domain },
  ];
}

// ---------------------------------------------------------------------------------------------
// The log of handled leads

type Claim = { attempt: number } | 'duplicate';

/**
 * Marks the lead as being handled, unless it already was (Meta resends). A lead whose last try
 * failed, or was cut off, may be tried again. Without the table, every delivery is handled.
 */
async function claimLead(leadId: string): Promise<Claim> {
  const table = envVars.LEAD_AUTOREPLY_TABLE?.trim();
  if (!table) {
    return { attempt: 1 };
  }
  const now = Math.floor(Date.now() / 1000);
  try {
    const result = await dynamo().send(
      new UpdateItemCommand({
        TableName: table,
        Key: { pk: { S: `meta-lead#${leadId}` } },
        UpdateExpression:
          'ADD attempts :one SET #state = :claimed, claimedAt = :now, expiresAt = :exp',
        ConditionExpression:
          'attribute_not_exists(pk) OR #state = :failed OR (#state = :claimed AND claimedAt < :stale)',
        ExpressionAttributeNames: { '#state': 'state' },
        ExpressionAttributeValues: {
          ':one': { N: '1' },
          ':claimed': { S: 'claimed' },
          ':failed': { S: 'failed' },
          ':now': { N: String(now) },
          ':stale': { N: String(now - STALE_CLAIM_SECONDS) },
          ':exp': { N: String(now + LEAD_MEMORY_SECONDS) },
        },
        ReturnValues: 'UPDATED_NEW',
      }),
      { abortSignal: AbortSignal.timeout(3000) }
    );
    return { attempt: Number(result.Attributes?.attempts?.N ?? '1') };
  } catch (error) {
    if (isConditionFailure(error)) {
      return 'duplicate';
    }
    // Better a lead twice than not at all.
    console.error('Meta lead log unavailable; handling the lead without it', error);
    return { attempt: 1 };
  }
}

async function finishLead(leadId: string, state: 'done' | 'failed'): Promise<void> {
  const table = envVars.LEAD_AUTOREPLY_TABLE?.trim();
  if (!table) {
    return;
  }
  try {
    await dynamo().send(
      new UpdateItemCommand({
        TableName: table,
        Key: { pk: { S: `meta-lead#${leadId}` } },
        UpdateExpression: 'SET #state = :state, finishedAt = :now',
        ExpressionAttributeNames: { '#state': 'state' },
        ExpressionAttributeValues: {
          ':state': { S: state },
          ':now': { N: String(Math.floor(Date.now() / 1000)) },
        },
      }),
      { abortSignal: AbortSignal.timeout(3000) }
    );
  } catch (error) {
    console.error(`Meta lead ${leadId}: could not record "${state}"`, error);
  }
}

// ---------------------------------------------------------------------------------------------
// Handling one lead

/** Error text with the token and app secret blanked out, just in case. */
function safeReason(error: unknown): string {
  let text = error instanceof Error ? error.message : String(error);
  for (const secret of [envVars.META_SYSTEM_USER_TOKEN, envVars.META_APP_SECRET]) {
    const value = secret?.trim();
    if (value) {
      text = text.split(value).join('[hidden]');
    }
  }
  return text.slice(0, 500);
}

function validEmail(value?: string): string | undefined {
  const parsed = z.email().safeParse(value?.trim().toLowerCase());
  return parsed.success ? parsed.data : undefined;
}

/** The email to the person who sent the form. A failure is only logged: the lead already landed. */
async function answerSender(kind: MetaFormKind, leadId: string, to: string, host: string | null) {
  try {
    if (kind === 'kit') {
      const result = await sendKitEmail({ to, ip: null, host, place: 'meta' });
      console.info(`Meta lead ${leadId}: kit email ${result}`);
    } else if (kind === 'founding') {
      const result = await sendAutoReply({ to, form: 'founding', ip: null });
      console.info(`Meta lead ${leadId}: auto-reply ${result}`);
    }
  } catch (error) {
    console.error(`Meta lead ${leadId}: email to the sender failed`, error);
  }
}

export type LeadOutcome = 'done' | 'duplicate' | 'failed';

/**
 * Fetches one lead and sends it to the team, then emails the sender if their form has an email.
 * 'failed' means Meta should resend; the team is told once, on the first failed try.
 */
export async function handleMetaLead(
  change: LeadgenChange,
  host: string | null
): Promise<LeadOutcome> {
  const leadId = change.leadgen_id;
  const claim = await claimLead(leadId);
  if (claim === 'duplicate') {
    return 'duplicate';
  }

  try {
    const lead = await fetchLead(leadId);
    const formId = lead.form_id ?? change.form_id;
    const form = formId ? await formName(formId) : undefined;
    const kind = formKind(form, lead.ad_name);
    const answers = mapAnswers(lead.field_data);
    const email = validEmail(answers.email);

    const summary = summarizeForm(kind === 'other' ? 'meta' : kind, {
      ...answers,
      via: META_FORM_SOURCE,
    });
    summary.fields.push(...answers.extra);
    const context = describeMetaLead({
      lead,
      change,
      form,
      email,
      domain: email ? await domainAge(email) : undefined,
    });

    const delivered = await deliverLead(summary, context, {
      name: answers.name,
      email,
      company: answers.company,
    });
    if (!delivered) {
      throw new MetaLeadError('Neither Mattermost nor the sales@ email took the lead.');
    }
    await finishLead(leadId, 'done');
    if (email) {
      await answerSender(kind, leadId, email, host);
    }
    return 'done';
  } catch (error) {
    const reason = safeReason(error);
    console.error(`Meta lead ${leadId} failed (try ${claim.attempt}): ${reason}`);
    await finishLead(leadId, 'failed');
    if (claim.attempt === 1) {
      await alertTeam({
        subject: `[Website alert] A Meta lead could not be fetched (${leadId})`,
        text: [
          'Someone sent one of our Facebook or Instagram lead forms, but the site could not fetch their answers from Meta, so the lead is not in Mattermost or the lead emails yet.',
          [
            `Meta lead ID: ${leadId}`,
            change.form_id ? `Form ID: ${change.form_id}` : '',
            change.ad_id ? `Ad ID: ${change.ad_id}` : '',
            change.page_id ? `Page ID: ${change.page_id}` : '',
            `Reason: ${reason}`,
          ]
            .filter(Boolean)
            .join('\n'),
          'Meta resends the notice for up to about 36 hours, so once the cause is fixed the lead arrives as usual. To see it now, open the Leads Center in Meta Business Suite, or download the form’s leads in Ads Manager.',
          'This alert is sent once per lead.',
        ].join('\n\n'),
      });
    }
    return 'failed';
  }
}
