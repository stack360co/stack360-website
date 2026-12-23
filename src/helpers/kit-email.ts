import { envVars } from '@/config/env';
import { MTD_KIT_FILES } from '@/constants/mtd-kit';
import { SITE_EMAIL, SITE_URL, UK_COMPANY_NAME, UK_COMPANY_NUMBER } from '@/constants/site';
import { claimFixedEmail } from '@/helpers/lead-autoreply';

/**
 * Emails the MTD client-chasing kit to whoever asked for it on /lp/accounting-automation#kit or in
 * the "kit-v1" Facebook/Instagram lead form.
 *
 * The same safety rules as the auto-reply, so the form can't be used to email strangers:
 * - Fixed text. Nothing the visitor typed goes into it, not even their name.
 * - One kit email per address (remembered as a one-way hash for 24 months), and the auto-reply's
 *   daily cap per IP (not for Meta lead forms, which come from Meta's servers).
 * - Links only ever point at stack360.co or this app's own Amplify previews.
 */

const RESEND_URL = 'https://api.resend.com/emails';
const SUBJECT = 'Your MTD client-chasing kit';

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Where the links point: the host the form was sent from when it's ours (so a preview's kit
 * email links to the preview's files), otherwise stack360.co.
 */
export function kitOrigin(host: string | null): string {
  const clean = (host ?? '').trim().toLowerCase();
  if (/^[a-z0-9-]+\.dh71mgyv937gh\.amplifyapp\.com$/.test(clean)) {
    return `https://${clean}`;
  }
  if (/^localhost:\d+$/.test(clean)) {
    return `http://${clean}`;
  }
  return SITE_URL;
}

function reviewLink(origin: string): string {
  const tags = 'utm_source=mtd-kit&utm_medium=email&utm_campaign=mtd-kit';
  // The /lp pages and /kit were removed (Waris, 23 Dec 2026), so the review is booked on /contact.
  return `${origin}/contact?${tags}`;
}

/** Where the request was made: the site's form, or a Facebook/Instagram lead form. */
export type KitRequestPlace = 'site' | 'meta';

const ASKED_WHERE: Record<KitRequestPlace, string> = {
  site: 'on stack360.co',
  meta: 'in our Facebook or Instagram form',
};

export function buildKitEmail(
  origin: string,
  place: KitRequestPlace = 'site'
): { subject: string; text: string; html: string } {
  const files = MTD_KIT_FILES.map((file) => ({ ...file, url: `${origin}${file.path}` }));
  const intro = `Here is the MTD client-chasing kit you asked for ${ASKED_WHERE[place]}:`;
  const review = reviewLink(origin);
  const footer = `${UK_COMPANY_NAME}, registered in England and Wales, company number ${UK_COMPANY_NUMBER}.`;

  const text = [
    'Hi,',
    intro,
    files.map((file) => `- ${file.label}: ${file.url}`).join('\n'),
    'Start with the chase timetable on page 2 of the PDF. Every email template is in the PDF and on the Templates tab of the tracker, ready to copy.',
    `If you'd like the requests and reminders to send themselves, book a free 20-minute review: ${review}`,
    "We may email you once more to ask whether the kit helped. If you'd rather we didn't, reply with \"stop\" and we won't write again. If you didn't ask for this kit, you can ignore this email.",
    `Stack360\n${SITE_EMAIL} · stack360.co`,
    footer,
  ].join('\n\n');

  const html = [
    '<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#181818;max-width:560px">',
    '<p style="margin:0 0 14px">Hi,</p>',
    `<p style="margin:0 0 14px">${escapeHtml(intro)}</p>`,
    '<ul style="margin:0 0 14px;padding-left:20px">',
    ...files.map(
      (file) =>
        `<li style="margin:0 0 6px"><a href="${escapeHtml(file.url)}">${escapeHtml(file.label)}</a></li>`
    ),
    '</ul>',
    '<p style="margin:0 0 14px">Start with the chase timetable on page 2 of the PDF. Every email template is in the PDF and on the Templates tab of the tracker, ready to copy.</p>',
    `<p style="margin:0 0 14px">If you’d like the requests and reminders to send themselves, <a href="${escapeHtml(review)}">book a free 20-minute review</a>.</p>`,
    '<p style="margin:0 0 14px">We may email you once more to ask whether the kit helped. If you’d rather we didn’t, reply with “stop” and we won’t write again. If you didn’t ask for this kit, you can ignore this email.</p>',
    `<p style="margin:0 0 14px">Stack360<br><a href="mailto:${SITE_EMAIL}">${SITE_EMAIL}</a> · <a href="https://stack360.co">stack360.co</a></p>`,
    `<p style="margin:20px 0 0;font-size:12px;color:#666">${escapeHtml(footer)}</p>`,
    '</div>',
  ].join('');

  return { subject: SUBJECT, text, html };
}

export type KitEmailResult = 'sent' | 'off' | 'already-replied' | 'ip-limit';

/** Sends the kit if the limits allow. Throws only on unexpected errors; the caller logs them. */
export async function sendKitEmail({
  to,
  ip,
  host,
  place = 'site',
}: {
  to: string;
  /** The visitor's IP, or null for a Meta lead form. */
  ip: string | null;
  host: string | null;
  place?: KitRequestPlace;
}): Promise<KitEmailResult> {
  const table = envVars.LEAD_AUTOREPLY_TABLE?.trim();
  const apiKey = envVars.RESEND_API_KEY?.trim();
  const from = envVars.LEAD_EMAIL_FROM?.trim();
  if (!table || !apiKey || !from) {
    return 'off';
  }
  const email = to.trim().toLowerCase();
  const limit = await claimFixedEmail({ table, email, ip, kind: 'kit', form: 'kit' });
  if (limit !== 'ok') {
    return limit;
  }

  const kit = buildKitEmail(kitOrigin(host), place);
  const response = await fetch(RESEND_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from,
      to: [email],
      reply_to: SITE_EMAIL,
      subject: kit.subject,
      text: kit.text,
      html: kit.html,
    }),
    signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) {
    throw new Error(`Resend returned ${response.status}: ${await response.text()}`);
  }
  return 'sent';
}
