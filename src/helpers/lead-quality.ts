/**
 * The lead quality gate (HQ for Waris, 4 Dec 2026: "Keep them out of GHL"). Spam, scams and vendor
 * pitches still reach sales@ and Mattermost, marked "[Filtered – not sent to CRM]" with the
 * reasons, but they don't become GoHighLevel contacts and opportunities.
 *
 * It errs towards letting a real buyer through: one clear pitch or spam sign filters a lead on its
 * own, but softer signs only count when two of them come together. A lead it lets through by
 * mistake costs a minute in GoHighLevel; a buyer kept out has to be added by hand.
 *
 * Plain TypeScript with no imports, so `node --test` runs its tests without the Next build.
 * The patterns come from real website enquiries logged as Lost (Scam), Nov–Dec 2026, in Twenty,
 * the CRM before GoHighLevel (retired 4 Dec 2026).
 */

export type LeadQualityInput = {
  email?: string;
  name?: string;
  company?: string;
  /** The free text: the contact form's message or the hire form's notes. */
  message?: string;
  /** Days since the email's domain was registered, when the RDAP lookup found it. */
  domainDays?: number;
};

export type LeadQuality = {
  /** True when the lead should stay out of GoHighLevel. */
  filtered: boolean;
  /** Why, in words for the sales@ email, Mattermost and the server log. No visitor details. */
  reasons: string[];
};

/** Well-known throwaway inboxes. A subdomain of one counts too. */
const DISPOSABLE_DOMAINS = new Set([
  '10minutemail.com',
  '10minutemail.net',
  '1secmail.com',
  '1secmail.net',
  '1secmail.org',
  'burnermail.io',
  'discard.email',
  'discardmail.com',
  'dispostable.com',
  'emailfake.com',
  'emailondeck.com',
  'fakeinbox.com',
  'getnada.com',
  'grr.la',
  'guerrillamail.biz',
  'guerrillamail.com',
  'guerrillamail.de',
  'guerrillamail.info',
  'guerrillamail.net',
  'guerrillamail.org',
  'guerrillamailblock.com',
  'inboxkitten.com',
  'mailcatch.com',
  'maildrop.cc',
  'mailinator.com',
  'mailnesia.com',
  'mailpoof.com',
  'mintemail.com',
  'moakt.com',
  'mohmal.com',
  'mytemp.email',
  'nada.email',
  'sharklasers.com',
  'spamgourmet.com',
  'temp-mail.io',
  'temp-mail.org',
  'tempinbox.com',
  'tempmail.com',
  'tempmail.net',
  'tempmailo.com',
  'tempr.email',
  'throwawaymail.com',
  'tmpmail.net',
  'tmpmail.org',
  'trashmail.com',
  'trashmail.de',
  'yopmail.com',
  'yopmail.fr',
  'yopmail.net',
]);

/** Top-level domains that spam comes from far more often than real firms. A soft sign only. */
const SPAMMY_TLDS = new Set([
  'bond',
  'buzz',
  'cfd',
  'click',
  'cyou',
  'icu',
  'monster',
  'quest',
  'rest',
  'sbs',
  'top',
  'xyz',
]);

/** A domain this new is a soft sign: lookalike scam domains are usually days old (0 and 6 days). */
const VERY_NEW_DOMAIN_DAYS = 30;

/** This many links in the free text is link stuffing on its own. Real buyers send one or two. */
const LINK_STUFFING = 4;

/**
 * Pitches that are never a buyer: each one alone keeps the lead out. Each pattern is written for
 * the seller's side of the sentence, so a buyer asking for the same thing still gets through
 * ("can you help with backlinks?" passes; "we offer high-DA backlinks" doesn't).
 */
const PITCHES: { reason: string; patterns: RegExp[] }[] = [
  {
    reason: 'Selling proxies',
    patterns: [/\b(residential|rotating|datacenter|isp|mobile) prox(y|ies)\b/],
  },
  {
    reason: 'Directory-listing pitch',
    patterns: [
      /\bcreate (a|your) (free )?(business |company |agency )?profile\b[^.?!]{0,40}\b(no cost|free|without charge)\b/,
      /\bfree (directory |business |company )?listing\b/,
      /\blink to your profile from your (site|website)\b/,
    ],
  },
  {
    reason: 'Paid feature or cover-story pitch',
    patterns: [
      /\b(paid|sponsored) (cover[- ]?story|feature|article|post|placement|interview)\b/,
      /\bcover[- ]?story\b[^.]{0,40}\b(opportunity|feature|fee)\b/,
      /\bparticipation fee\b/,
      /\bspecial edition\b[\s\S]{0,150}\b(excellence|innovators|magazine|cover)\b/,
    ],
  },
  {
    reason: 'SEO or link-building pitch',
    patterns: [
      /\b(we|i) (can )?(offer|provide|sell|have)\b[^.?!]{0,60}\b(guest posts?|backlinks?|link[- ]building|do-?follow links?)\b/,
      /\bhigh[- ](da|dr|authority) (sites?|websites?|backlinks?|links?)\b/,
      /\b(rank|get) (your (website|site)|you) (on|to|at) (the )?(first|1st|top) (page|position|spot)\b/,
      /\b(i|we) (was|were|am|are|have been) (checking|looking at|reviewing|analy[sz]ing) your (website|site)\b[^.?!]{0,80}\b(errors?|issues?|not ranking|seo)\b/,
    ],
  },
  {
    reason: 'Selling us clients or leads',
    patterns: [
      /\bdo you (need|want) (more )?(clients|customers|leads|sales|appointments)\b/,
      /\b(we|i) can (get|bring|send|generate) you (more )?(\d+\+? )?(qualified )?(clients|customers|leads|appointments)\b/,
    ],
  },
  {
    reason: 'Partner or reseller pitch aimed at agencies',
    patterns: [
      /\bpartnerships? with [^.?!]{0,60}\b(agencies|providers|resellers|integrators|consultancies)\b/,
      /\b(referral|reseller|affiliate) (and (referral|reseller|affiliate) )?(program(me)?s?|partnerships?)\b/,
    ],
  },
];

/**
 * Softer signs: real buyers sometimes say these too, so it takes two to keep a lead out.
 * "A long-term partnership" from a buyer isn't counted; "a potential partnership" is.
 */
const SOFT_SIGNS: { reason: string; pattern: RegExp }[] = [
  {
    reason: 'Partnership wording',
    pattern:
      /\b(potential|strategic|business|development|marketing) partnership\b|\bpartnership opportunit|\b(discuss|explore) (a |the )?(potential )?partnership\b/,
  },
  { reason: 'Written by a recruiter', pattern: /\brecruiter\b/ },
  {
    reason: 'Mass-outreach wording',
    pattern: /\breaching out (to you )?(through|via|using) your (contact |website )?form\b/,
  },
];

/** Lower case, straight quotes and single spaces, so the patterns stay simple. */
function normalise(text: string): string {
  return text.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim();
}

function emailDomain(email?: string): string | undefined {
  return email?.split('@')[1]?.trim().toLowerCase() || undefined;
}

function isDisposable(domain: string): boolean {
  const parts = domain.split('.');
  return parts.some((_, index) => DISPOSABLE_DOMAINS.has(parts.slice(index).join('.')));
}

/** Spam bots' blank-page template: "ads show a blank page, I'm losing ad revenue". */
function isBlankPageTemplate(text: string): boolean {
  return (
    /\bblank (white )?page\b/.test(text) && /\bad(vertising|vertisement)? revenue\b/.test(text)
  );
}

export function checkLeadQuality(input: LeadQualityInput): LeadQuality {
  const domain = emailDomain(input.email);
  const text = normalise([input.name, input.company, input.message].filter(Boolean).join('\n'));
  const strong: string[] = [];
  const soft: string[] = [];

  if (domain && isDisposable(domain)) {
    strong.push(`Disposable email address (${domain})`);
  }
  const links = text.match(/https?:\/\/|\bwww\./g)?.length ?? 0;
  if (links >= LINK_STUFFING) {
    strong.push(`${links} links in the message`);
  }
  for (const { reason, patterns } of PITCHES) {
    if (patterns.some((pattern) => pattern.test(text))) {
      strong.push(reason);
    }
  }
  if (isBlankPageTemplate(text)) {
    strong.push('Known scam template (ads show a blank page)');
  }

  if (input.domainDays !== undefined && input.domainDays < VERY_NEW_DOMAIN_DAYS) {
    soft.push(`Email domain registered ${input.domainDays} days ago`);
  }
  const tld = domain?.split('.').pop();
  if (tld && SPAMMY_TLDS.has(tld)) {
    soft.push(`Email on a .${tld} domain`);
  }
  for (const { reason, pattern } of SOFT_SIGNS) {
    if (pattern.test(text)) {
      soft.push(reason);
    }
  }

  const filtered = strong.length > 0 || soft.length >= 2;
  return { filtered, reasons: filtered ? [...strong, ...soft] : [] };
}
