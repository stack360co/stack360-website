import { routes } from '@/constants/routes';
import { buildLeadEmail, type LeadEmail, sendLeadEmail } from '@/helpers/lead-email';
import { type FormSummary, generateFormText, type KeyValuePair } from '@/helpers/markdown';

/**
 * Sends one lead to the team: the Mattermost post and the sales@ email, in the same format for
 * every source (website forms and Meta lead forms). True if at least one copy landed.
 */
export async function deliverLead(
  summary: FormSummary,
  leadContext: KeyValuePair[],
  person: { name?: string; email?: string; company?: string }
): Promise<boolean> {
  const [chat, email] = await Promise.allSettled([
    postToMattermost(generateFormText(summary, leadContext)),
    sendLeadEmail(buildLeadEmail(summary, leadContext, person), person.email),
  ]);
  if (chat.status === 'rejected') {
    console.error('Mattermost webhook failed', chat.reason);
  }
  if (email.status === 'rejected') {
    console.error('Lead email failed', email.reason);
  }
  return chat.status === 'fulfilled' || (email.status === 'fulfilled' && email.value === 'sent');
}

/**
 * A note to the team that isn't a lead (for example, a Meta lead that couldn't be fetched): the same
 * two channels, but the email subject doesn't carry the "[Website lead]" prefix, so the lead watch
 * doesn't file it as a deal.
 */
export async function alertTeam(alert: LeadEmail): Promise<void> {
  const [chat, email] = await Promise.allSettled([
    postToMattermost(`## ⚠️ ${alert.subject}\n\n${alert.text}`),
    sendLeadEmail(alert),
  ]);
  if (chat.status === 'rejected') {
    console.error('Mattermost alert failed', chat.reason);
  }
  if (email.status === 'rejected') {
    console.error('Alert email failed', email.reason);
  }
}

/** Posts the message, retrying once so a brief Mattermost hiccup doesn't lose a lead. */
async function postToMattermost(text: string) {
  try {
    await sendToMattermost(text);
  } catch {
    await new Promise((resolve) => setTimeout(resolve, 800));
    await sendToMattermost(text);
  }
}

async function sendToMattermost(text: string) {
  const response = await fetch(routes.webhook.mattermost, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
    signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) {
    throw new Error(`Mattermost returned ${response.status}: ${await response.text()}`);
  }
}
