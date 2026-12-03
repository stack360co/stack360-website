import { z } from 'zod';

/**
 * Instantly webhooks (HQ, 3 Dec 2026: "what about custom integrations like instantly?"). Instantly
 * has no GoHighLevel integration, so its reply events come to /api/leads/instantly and are turned
 * into GHL contacts the same way as website leads. This file only reads the payload and decides
 * what it means; the route acts on it.
 *
 * Instantly's payload puts the event and the lead's fields at the top level (lead_email,
 * campaign_name, reply_text, firstName, companyName, website…). Field names vary between event
 * types and versions, so each value is read from the names it may come under, and anything
 * missing is simply left out.
 */

export type InstantlyLead = {
  email: string;
  name?: string;
  company?: string;
  website?: string;
  campaign?: string;
  /** GHL's Niche option, from the campaign's name. */
  niche?: string;
};

export type InstantlyAction =
  | { action: 'reply'; lead: InstantlyLead }
  | { action: 'optOut'; lead: InstantlyLead; reason: string }
  | { action: 'ignore'; reason: string };

type Payload = Record<string, unknown>;

const email = z.email().max(254);

/**
 * The first non-empty string among these keys, at the top level or under `lead`. Whitespace is
 * flattened, except for message text (`keepLines`), where line breaks mark the quoted history.
 */
function pick(payload: Payload, keys: string[], max = 200, keepLines = false): string | undefined {
  const lead = (payload.lead && typeof payload.lead === 'object' ? payload.lead : {}) as Payload;
  for (const key of keys) {
    for (const source of [payload, lead]) {
      const value = source[key];
      if (typeof value === 'string' && value.trim()) {
        const text = keepLines ? value.trim() : value.trim().replace(/\s+/g, ' ');
        return text.slice(0, max);
      }
    }
  }
  return undefined;
}

/** The niche the campaign was written for, as a GHL Niche option. */
export function nicheFromCampaign(campaign?: string): string | undefined {
  if (!campaign) {
    return undefined;
  }
  if (/accountan|bookkeep|\bcpa\b|\bmtd\b/i.test(campaign)) {
    return 'Accountancy & bookkeeping';
  }
  if (/letting|landlord|property|estate agent/i.test(campaign)) {
    return 'Lettings & property';
  }
  if (/\bvets?\b|veterinar/i.test(campaign)) {
    return 'Veterinary';
  }
  return undefined;
}

const replyText = (payload: Payload) =>
  pick(payload, ['reply_text', 'reply_text_snippet', 'text'], 8000, true) ?? '';

/** The reply's own words: quoted history ("> …", "On … wrote:") cut off. */
function ownWords(text: string): string {
  const cut = text.search(/\n\s*(>|On .{0,200}wrote:|From: |-----Original Message-----)/i);
  return (cut > 0 ? text.slice(0, cut) : text).slice(0, 600);
}

/** Out-of-office and other automatic replies (Instantly has no separate event for them). */
export function isAutoReply(payload: Payload): boolean {
  if (payload.is_auto_reply === true || payload.isAutoReply === true) {
    return true;
  }
  const subject = pick(payload, ['reply_subject', 'subject']) ?? '';
  const text = ownWords(replyText(payload));
  return (
    /^(automatic reply|auto(matic)?[- ]?(reply|response)|out of (the )?office|ooo\b|away\b|absence|on (annual )?leave)/i.test(
      subject
    ) ||
    /\b(out of (the )?office|automatic reply|auto-?reply|on annual leave|currently away|limited access to (my )?email|away from (my )?(desk|email))\b/i.test(
      text.slice(0, 300)
    )
  );
}

/** A reply that plainly asks us to stop. "Not interested" alone is a reply, not an opt-out. */
export function isOptOutReply(payload: Payload): boolean {
  const text = ownWords(replyText(payload));
  return /\b(unsubscribe|remove me|take me off|opt(-|\s)?out|stop (emailing|contacting|messaging|sending)|do not (email|contact)|don['’]t (email|contact)|no more emails|please remove|remove (us|this address|my (email|address)))\b/i.test(
    text
  );
}

/** What a webhook means for GoHighLevel. */
export function classifyInstantlyEvent(payload: Payload): InstantlyAction {
  const event = typeof payload.event_type === 'string' ? payload.event_type : '';
  const address = pick(payload, ['lead_email', 'email', 'leadEmail'], 254)?.toLowerCase();
  if (!['reply_received', 'lead_interested', 'lead_unsubscribed'].includes(event)) {
    return { action: 'ignore', reason: `event ${event || 'unknown'}` };
  }
  if (!address || !email.safeParse(address).success) {
    return { action: 'ignore', reason: 'no valid lead email' };
  }
  const first = pick(payload, ['firstName', 'first_name'], 80);
  const last = pick(payload, ['lastName', 'last_name'], 80);
  const campaign = pick(payload, ['campaign_name', 'campaignName'], 120);
  const lead: InstantlyLead = {
    email: address,
    name: [first, last].filter(Boolean).join(' ') || pick(payload, ['name', 'full_name'], 120),
    company: pick(payload, ['companyName', 'company_name', 'company'], 120),
    website: pick(payload, ['website', 'companyDomain', 'company_domain'], 200),
    campaign,
    niche: nicheFromCampaign(campaign),
  };
  if (event === 'lead_unsubscribed') {
    return { action: 'optOut', lead, reason: 'Unsubscribed from our cold email (Instantly)' };
  }
  if (event === 'reply_received' && isAutoReply(payload)) {
    return { action: 'ignore', reason: 'automatic reply' };
  }
  if (event === 'reply_received' && isOptOutReply(payload)) {
    return { action: 'optOut', lead, reason: 'Replied asking us to stop emailing (Instantly)' };
  }
  return { action: 'reply', lead };
}
