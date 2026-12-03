import {
  GHL_API,
  GHL_API_VERSION,
  GHL_COLD_REPLY_TAG,
  GHL_CONTACT_FIELDS,
  GHL_DEFAULT_LOCATION_ID,
  GHL_DO_NOT_CONTACT_TAG,
  GHL_KIT_TAG,
  GHL_OPPORTUNITY_FIELDS,
  GHL_PIPELINE,
  GHL_STAGES_BEFORE_CALL,
} from '@/constants/ghl';
import type { LeadContextData } from '@/helpers/lead-context';

/**
 * Website leads into GoHighLevel (HQ, 3 Dec 2026): the contact is created or updated, and it gets
 * one open opportunity in the "Sales" pipeline. This runs beside the Mattermost post and the
 * sales@ email, which stay exactly as they were: if GHL is down or refuses, the lead still reaches
 * the team, and the error is only logged. Without GHL_API_TOKEN it does nothing.
 *
 * Never log the token, and log no visitor details: only the step, the status and GHL's message.
 */

export type GhlLeadKind = 'contact' | 'hire' | 'kit' | 'booking' | 'coldReply';

export type GhlLead = {
  kind: GhlLeadKind;
  name?: string;
  email: string;
  company?: string;
  phone?: string;
  website?: string;
  jobTitle?: string;
  context: LeadContextData;
  /** Cold email replies: the Instantly campaign, named in the opportunity. */
  campaign?: string;
  /** Overrides the niche worked out from the pages, e.g. from the campaign's name. */
  niche?: string;
};

type GhlResult = { status: 'skipped' | 'done' | 'failed'; contactId?: string; detail?: string };

const ENQUIRY_VIA: Record<GhlLeadKind, string> = {
  contact: 'Contact form',
  hire: 'Hire form',
  kit: 'Kit download',
  booking: 'Calendly booking',
  coldReply: 'Cold email reply',
};

/** Tags added (never replacing others) by kind. */
const TAGS: Partial<Record<GhlLeadKind, string>> = {
  kit: GHL_KIT_TAG,
  coldReply: GHL_COLD_REPLY_TAG,
};

const CONSENT: Record<NonNullable<LeadContextData['adConsent']>, string> = {
  granted: 'Granted',
  denied: 'Denied',
  not_required: 'Not required',
  unknown: 'Unknown',
};

/** Pages that tell us the visitor is an accountancy or bookkeeping practice. */
const ACCOUNTING_PAGE =
  /^\/(lp\/(accounting-automation|ai-for-accountants)|who-we-help\/accounting-firms|blog\/mtd-)/;

class GhlError extends Error {}

function settings() {
  const token = process.env.GHL_API_TOKEN?.trim();
  const locationId = process.env.GHL_LOCATION_ID?.trim() || GHL_DEFAULT_LOCATION_ID;
  return token ? { token, locationId } : null;
}

async function ghl<T>(
  token: string,
  step: string,
  path: string,
  init: { method: 'GET' | 'POST' | 'PUT'; body?: unknown } = { method: 'GET' }
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${GHL_API}${path}`, {
      method: init.method,
      headers: {
        Authorization: `Bearer ${token}`,
        Version: GHL_API_VERSION,
        Accept: 'application/json',
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: init.body ? JSON.stringify(init.body) : undefined,
      cache: 'no-store',
      signal: AbortSignal.timeout(6000),
    });
  } catch (error) {
    throw new GhlError(`${step}: ${error instanceof Error ? error.name : 'network error'}`);
  }
  const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok) {
    const message = typeof data.message === 'string' ? data.message : JSON.stringify(data.message);
    throw new GhlError(`${step}: GHL ${response.status} ${(message ?? '').slice(0, 200)}`);
  }
  return data as T;
}

/** Website form, Calendly, or the ad or channel the UTM tags name. */
export function leadSource(kind: GhlLeadKind, context: LeadContextData): string {
  if (kind === 'coldReply') {
    return 'Cold email (Instantly)';
  }
  const source = context.utmSource?.toLowerCase() ?? '';
  const medium = context.utmMedium?.toLowerCase() ?? '';
  if (
    context.gclid ||
    context.gbraid ||
    context.wbraid ||
    (source === 'google' && /^(cpc|ppc|paid)/.test(medium))
  ) {
    return 'Google Ads';
  }
  if (source === 'youtube') {
    return 'YouTube';
  }
  if (source === 'linkedin') {
    return 'LinkedIn';
  }
  if (source === 'instantly' || medium === 'cold-email' || medium === 'cold_email') {
    return 'Cold email (Instantly)';
  }
  return kind === 'booking' ? 'Calendly' : 'Website form';
}

/** "Accountancy & bookkeeping" when the page or the kit says so; otherwise left empty. */
export function niche(kind: GhlLeadKind, context: LeadContextData): string | undefined {
  const pages = [context.page, context.firstPage].map((page) => page?.split(/[?#]/)[0] ?? '');
  return kind === 'kit' || pages.some((page) => ACCOUNTING_PAGE.test(page))
    ? 'Accountancy & bookkeeping'
    : undefined;
}

/** Only the fields with a value, so a returning visitor's earlier answers aren't blanked. */
export function contactFields(lead: GhlLead) {
  const { context } = lead;
  const click = context.gclid
    ? { id: context.gclid, type: 'GCLID' }
    : context.gbraid
      ? { id: context.gbraid, type: 'GBRAID' }
      : context.wbraid
        ? { id: context.wbraid, type: 'WBRAID' }
        : null;
  const values: [string, string | undefined][] = [
    [GHL_CONTACT_FIELDS.utmSource, context.utmSource],
    [GHL_CONTACT_FIELDS.utmMedium, context.utmMedium],
    [GHL_CONTACT_FIELDS.utmCampaign, context.utmCampaign],
    [GHL_CONTACT_FIELDS.utmTerm, context.utmTerm],
    [GHL_CONTACT_FIELDS.utmContent, context.utmContent],
    [GHL_CONTACT_FIELDS.adClickId, click?.id],
    [GHL_CONTACT_FIELDS.adClickType, click?.type],
    [GHL_CONTACT_FIELDS.adClickAt, click ? context.clickAt : undefined],
    [GHL_CONTACT_FIELDS.adConsent, context.adConsent ? CONSENT[context.adConsent] : undefined],
    [GHL_CONTACT_FIELDS.landingPage, context.firstPage],
    [GHL_CONTACT_FIELDS.firstReferrer, context.firstReferrer],
    [GHL_CONTACT_FIELDS.enquiryPage, context.page],
    [GHL_CONTACT_FIELDS.jobTitle, lead.jobTitle],
  ];
  return values
    .filter((entry): entry is [string, string] => Boolean(entry[1]))
    .map(([id, value]) => ({ id, field_value: value }));
}

function splitName(name?: string) {
  const parts = name?.trim().split(/\s+/).filter(Boolean) ?? [];
  return parts.length
    ? { firstName: parts[0], lastName: parts.slice(1).join(' ') || undefined }
    : {};
}

type Opportunity = {
  id: string;
  contactId?: string;
  pipelineId?: string;
  status?: string;
  pipelineStageId?: string;
  /** GHL returns values as fieldValueString, fieldValueArray and so on, by field type. */
  customFields?: ({ id: string } & Record<string, unknown>)[];
};

const filled = (value: unknown) =>
  Array.isArray(value) ? value.length > 0 : value !== undefined && value !== null && value !== '';

const hasValue = (opportunity: Opportunity, fieldId: string) =>
  opportunity.customFields?.some(
    (field) =>
      field.id === fieldId &&
      Object.entries(field).some(
        ([key, value]) => /^(fieldValue|field_value$|value$)/.test(key) && filled(value)
      )
  ) ?? false;

function addTags(token: string, contactId: string, tags: string[]) {
  return ghl(token, 'add tag', `/contacts/${contactId}/tags`, { method: 'POST', body: { tags } });
}

/** The contact's open opportunities in the Sales pipeline (checked here as well as in the query). */
async function openOpportunities(token: string, locationId: string, contactId: string) {
  const query = new URLSearchParams({
    location_id: locationId,
    contact_id: contactId,
    pipeline_id: GHL_PIPELINE.id,
    status: 'open',
  });
  const found = await ghl<{ opportunities?: Opportunity[] }>(
    token,
    'find opportunity',
    `/opportunities/search?${query}`
  );
  // So another contact's opportunity is never touched, even if the query filter were ignored.
  return (found.opportunities ?? []).filter(
    (opportunity) =>
      opportunity.contactId === contactId &&
      opportunity.pipelineId === GHL_PIPELINE.id &&
      opportunity.status === 'open'
  );
}

/**
 * Creates or updates the contact, tags kit leads, then gives the contact one open opportunity in
 * the Sales pipeline: a new one at "New lead" (a booking: "Call booked"), or, if one is already
 * open, the same one, moved to "Call booked" for a booking that comes before that stage. Fields
 * already set on an open opportunity are left alone.
 */
export async function syncLeadToGhl(lead: GhlLead): Promise<GhlResult> {
  const config = settings();
  if (!config) {
    return { status: 'skipped', detail: 'GHL_API_TOKEN is not set' };
  }
  const { token, locationId } = config;

  try {
    const upserted = await ghl<{ contact?: { id?: string } }>(
      token,
      'contact upsert',
      '/contacts/upsert',
      {
        method: 'POST',
        body: {
          locationId,
          email: lead.email,
          ...(lead.name ? { name: lead.name.trim(), ...splitName(lead.name) } : {}),
          ...(lead.phone ? { phone: lead.phone } : {}),
          ...(lead.company ? { companyName: lead.company } : {}),
          ...(lead.website ? { website: lead.website } : {}),
          source: lead.kind === 'coldReply' ? 'Instantly cold email' : 'stack360.co website',
          customFields: contactFields(lead),
        },
      }
    );
    const contactId = upserted.contact?.id;
    if (!contactId) {
      throw new GhlError('contact upsert: no contact id in the reply');
    }

    // Tags are added, never replaced, so a "do not contact" tag set by the team survives.
    const tag = TAGS[lead.kind];
    if (tag) {
      await addTags(token, contactId, [tag]);
    }

    const open = (await openOpportunities(token, locationId, contactId))[0];

    const wanted: [string, string | undefined][] = [
      [GHL_OPPORTUNITY_FIELDS.leadSource, leadSource(lead.kind, lead.context)],
      [GHL_OPPORTUNITY_FIELDS.enquiryVia, ENQUIRY_VIA[lead.kind]],
      [GHL_OPPORTUNITY_FIELDS.niche, lead.niche ?? niche(lead.kind, lead.context)],
      [GHL_OPPORTUNITY_FIELDS.scamCheck, 'Not checked'],
    ];

    if (open) {
      const customFields = wanted
        .filter(
          (entry): entry is [string, string] => Boolean(entry[1]) && !hasValue(open, entry[0])
        )
        .map(([id, value]) => ({ id, field_value: value }));
      const moveToCall =
        lead.kind === 'booking' &&
        (!open.pipelineStageId || GHL_STAGES_BEFORE_CALL.has(open.pipelineStageId));
      if (customFields.length || moveToCall) {
        await ghl(token, 'update opportunity', `/opportunities/${open.id}`, {
          method: 'PUT',
          body: {
            ...(moveToCall ? { pipelineStageId: GHL_PIPELINE.stages.callBooked } : {}),
            ...(customFields.length ? { customFields } : {}),
          },
        });
      }
      return { status: 'done', contactId, detail: `updated opportunity ${open.id}` };
    }

    await ghl(token, 'create opportunity', '/opportunities/', {
      method: 'POST',
      body: {
        locationId,
        pipelineId: GHL_PIPELINE.id,
        pipelineStageId:
          lead.kind === 'booking' ? GHL_PIPELINE.stages.callBooked : GHL_PIPELINE.stages.newLead,
        status: 'open',
        contactId,
        name: `${lead.name?.trim() || lead.company?.trim() || lead.email} · ${ENQUIRY_VIA[lead.kind]}${
          lead.campaign ? ` (${lead.campaign.slice(0, 80)})` : ''
        }`,
        customFields: wanted
          .filter((entry): entry is [string, string] => Boolean(entry[1]))
          .map(([id, value]) => ({ id, field_value: value })),
      },
    });
    return { status: 'done', contactId, detail: 'created opportunity' };
  } catch (error) {
    const detail = error instanceof GhlError ? error.message : 'unexpected error';
    console.error(`GoHighLevel sync failed (${lead.kind}): ${detail}`);
    return { status: 'failed', detail };
  }
}

/**
 * An opt-out (Instantly unsubscribe, or a reply asking us to stop): the contact is created or
 * updated with email DND on and the tag "do not contact", gets no opportunity, and any open Sales
 * opportunity is marked lost. PECR: nobody may email them again.
 */
export async function markDoNotContact(person: {
  email: string;
  name?: string;
  company?: string;
  website?: string;
  reason: string;
}): Promise<GhlResult> {
  const config = settings();
  if (!config) {
    return { status: 'skipped', detail: 'GHL_API_TOKEN is not set' };
  }
  const { token, locationId } = config;
  try {
    const upserted = await ghl<{ contact?: { id?: string } }>(
      token,
      'contact upsert (opt-out)',
      '/contacts/upsert',
      {
        method: 'POST',
        body: {
          locationId,
          email: person.email,
          ...(person.name ? { name: person.name.trim(), ...splitName(person.name) } : {}),
          ...(person.company ? { companyName: person.company } : {}),
          ...(person.website ? { website: person.website } : {}),
          source: 'Instantly cold email',
          // The live API wants "Email" (capitalised): "email" is refused with a 422 (3 Dec 2026).
          dndSettings: {
            Email: { status: 'active', message: person.reason.slice(0, 200), code: 'OPTED_OUT' },
          },
        },
      }
    );
    const contactId = upserted.contact?.id;
    if (!contactId) {
      throw new GhlError('contact upsert (opt-out): no contact id in the reply');
    }
    await addTags(token, contactId, [GHL_DO_NOT_CONTACT_TAG]);
    const open = await openOpportunities(token, locationId, contactId);
    await Promise.all(
      open.map((opportunity) =>
        ghl(token, 'mark opportunity lost', `/opportunities/${opportunity.id}/status`, {
          method: 'PUT',
          body: { status: 'lost' },
        })
      )
    );
    return {
      status: 'done',
      contactId,
      detail: `opted out; ${open.length} opportunity marked lost`,
    };
  } catch (error) {
    const detail = error instanceof GhlError ? error.message : 'unexpected error';
    console.error(`GoHighLevel opt-out failed: ${detail}`);
    return { status: 'failed', detail };
  }
}
