import { envVars } from '@/config/env';
import { SITE_EMAIL } from '@/constants/site';
import {
  FILTERED_TAG,
  type FormSummary,
  filteredNote,
  type KeyValuePair,
} from '@/helpers/markdown';

const RESEND_URL = 'https://api.resend.com/emails';

/**
 * Every lead email's subject starts with this, so a Gmail filter or search can keep website leads
 * apart from the reports that also arrive at sales@.
 */
export const LEAD_SUBJECT_PREFIX = '[Website lead]';

export type LeadEmail = { subject: string; text: string };

/** Visitor text in a subject line: one line, and short enough to read in an inbox. */
function oneLine(value: string, max: number): string {
  const flat = value.replace(/\s+/g, ' ').trim();
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
}

/** The plain-text email sent to sales@ for each enquiry, alongside the Mattermost post. */
export function buildLeadEmail(
  summary: FormSummary,
  leadContext: KeyValuePair[],
  person: { name?: string; email?: string; company?: string }
): LeadEmail {
  const newDomain = leadContext.some(
    ({ label, value }) => label === 'Domain' && value?.startsWith('⚠️')
  );
  const name = person.name ? oneLine(person.name, 60) : '';
  // A first-screen kit request has only an email address, so the subject names that instead.
  const who =
    name && person.company
      ? `${name} (${oneLine(person.company, 60)})`
      : name || (person.email ? oneLine(person.email, 80) : '');
  const filtered = summary.filtered?.length ? summary.filtered : undefined;
  const subject = [
    LEAD_SUBJECT_PREFIX,
    filtered ? FILTERED_TAG : '',
    newDomain ? '⚠️ New domain ·' : '',
    who ? `${summary.label}: ${who}` : summary.label,
  ]
    .filter(Boolean)
    .join(' ');

  const lines = (pairs: KeyValuePair[]) =>
    pairs.filter(({ value }) => value).map(({ label, value }) => `${label}: ${value}`);

  const sections = [
    filtered ? `${FILTERED_TAG}\n${filteredNote(filtered)}` : '',
    `${summary.label} from ${summary.source ?? 'stack360.co'}`,
    lines(summary.fields).join('\n'),
    summary.bodyContent && summary.bodyHeader
      ? `${summary.bodyHeader}:\n${summary.bodyContent}`
      : (summary.bodyContent ?? ''),
    leadContext.some(({ value }) => value)
      ? ['Lead context', ...lines(leadContext)].join('\n')
      : '',
    person.email
      ? `Replying goes straight to ${person.email}. If anything looks off, run the scam checklist first.`
      : '',
  ];
  return { subject, text: sections.filter(Boolean).join('\n\n') };
}

/**
 * Sends the lead email through Resend. Without RESEND_API_KEY and LEAD_EMAIL_FROM it does nothing,
 * so the site can deploy before the sender is set up.
 */
export async function sendLeadEmail(
  email: LeadEmail,
  replyTo?: string
): Promise<'sent' | 'skipped'> {
  const apiKey = envVars.RESEND_API_KEY?.trim();
  const from = envVars.LEAD_EMAIL_FROM?.trim();
  if (!apiKey || !from) {
    console.warn('Lead email skipped: RESEND_API_KEY and LEAD_EMAIL_FROM are not both set.');
    return 'skipped';
  }

  const response = await fetch(RESEND_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from,
      to: [SITE_EMAIL],
      reply_to: replyTo,
      subject: email.subject,
      text: email.text,
    }),
    signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) {
    throw new Error(`Resend returned ${response.status}: ${await response.text()}`);
  }
  return 'sent';
}
