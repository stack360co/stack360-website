import { SITE_PROFILES } from '@/constants/site';

/**
 * /lp/distributors: the Meta landing page for US wholesale distributors whose customers email
 * purchase orders that staff retype into QuickBooks or Fishbowl (HQ, 23 Dec 2026). US English.
 *
 * Every price on the page comes from this file, so an approved change is made here once.
 */

export const DISTRIBUTOR_PRICES = {
  /** Approved by Waris on 23 Dec 2026, with the day-21 deposit-back guarantee below. */
  firstAutomation: 1950,
  /** Approved by Waris on 23 Dec 2026. */
  extraWorkflow: 1250,
  /** Approved by Waris on 23 Dec 2026. First 30 days free after go-live. */
  monitoringPerMonth: 249,
} as const;

export const formatUsd = (amount: number) => `$${amount.toLocaleString('en-US')}`;

/**
 * The 93-second video, remade from scratch on 24 Dec 2026 (source files in
 * ~/stack360-crm/youtube/brag/distributors-v2): new script and voice, new scenes, and a new order desk
 * demo app (~/stack360-crm/demos/po-to-quickbooks, made-up data) recorded to the voice at full
 * resolution, with the real QuickBooks Online sandbox estimate it creates. It is the page's only video
 * at the top. Until play the frame shows the video's title frame as a still cover: nothing plays on its
 * own (Waris, 24 Dec 2026). Captions are burned into both cuts, so there is no separate captions track.
 * The CDN caches files in /public, so a new cut gets a new file name (next: -v6, phone -v5).
 */
export const DISTRIBUTOR_VIDEO = {
  /** The name GA4's video events carry. */
  title: 'distributors-vsl',
  src: '/video/distributors-vsl-v5.mp4',
  /** The 4:5 cut for phones, with text sized to read in a phone-width player. */
  phoneSrc: '/video/distributors-vsl-phone-v4.mp4',
  length: '1:33',
  /** The title frame (frame 0 of each cut): 16:9, and the top square of the phone cut. */
  poster: '/video/distributors-vsl-v5-cover.jpg',
  phonePoster: '/video/distributors-vsl-phone-v4-cover.jpg',
} as const;

// US-only campaign (Waris, 23 Dec 2026): no UK mentions on this page. Since 24 Dec the footer is only
// "© Stack360 · sales@", Privacy, Terms and Cookie settings: no company registration line (Waris).
/**
 * Ratings and track record, shown as badges: plain under the hero button, linked to the profiles
 * under the client videos. Scores exactly as each public profile shows them (the same figures as
 * stack360.co's TrustBadges); never show a badge or award the platform hasn't given us.
 * Upwork was taken off on 24 Dec 2026 (Waris): to a US owner it can read as "freelancer".
 */
export const DISTRIBUTOR_RATINGS: readonly {
  platform: 'Clutch' | 'G2';
  score: string;
  href: string;
}[] = [
  { platform: 'Clutch', score: '5.0', href: SITE_PROFILES.clutch },
  { platform: 'G2', score: '5.0', href: SITE_PROFILES.g2 },
];
export const DISTRIBUTOR_TRACK_RECORD = { figure: '200+', label: 'projects since 2019' } as const;

export const DISTRIBUTOR_HERO = {
  h1: 'Stop retyping customer POs.',
  subhead:
    'For distributors on QuickBooks or Fishbowl: every PO your customers email becomes a checked draft order. Your team approves it instead of typing it.',
  /** The subhead on phones, shorter so the button stays on the first screen (HQ, 24 Dec 2026). */
  subheadShort:
    'Every PO your customers email becomes a checked draft order in QuickBooks or Fishbowl.',
  guarantee:
    "Live in 14 days. If it isn't working by day 21, you get your deposit back and never pay the second half.",
  cta: 'Book my free order-desk review',
  ctaNote:
    "A 20-minute video call. Bring three recent POs and we'll tell you straight if this fits.",
} as const;

/** Beside the calendar: what the 20 minutes covers. */
export const DISTRIBUTOR_CALL_STEPS = [
  'We look at how orders reach you and where they end up.',
  "We check your QuickBooks or Fishbowl version and how we'd connect to it.",
  "You get a written scope with a fixed price and a go-live date, or a straight answer that it isn't a fit.",
] as const;

/**
 * One order, before and after: the PO from the video's demo and the estimate it became in the
 * QuickBooks Online sandbox (made-up customer, items and prices). The orange ring on each picture
 * marks the one price that changed. Source pictures: ~/stack360-crm/youtube/brag/distributors-v2/
 * work/img. Added after the offer review on 29 Dec 2026: nothing outside the video showed the job
 * done. The CDN caches files in /public, so a new picture gets a new file name.
 */
export const DISTRIBUTOR_EXAMPLE = {
  title: 'PO 4471, from email to QuickBooks',
  /** The same sum as in the video and the ads. */
  cost: '30 emailed orders a day, at 6 minutes each, is 3 hours of typing.',
  after: 'On this one, someone checked a price and clicked Approve.',
  note: 'Demo order with made-up data.',
  steps: [
    {
      label: 'The PO the customer emailed',
      text: 'Line 2 asks for glass cleaner at $31.75 a case.',
      alt: 'Purchase order 4471 from Bright Clean Facilities: five lines, with glass cleaner at 31.75 marked',
      wide: { src: '/images/distributors/po-4471-wide-v1.webp', width: 1530, height: 1102 },
      phone: { src: '/images/distributors/po-4471-phone-v1.webp', width: 1212, height: 408 },
    },
    {
      label: 'The draft in QuickBooks',
      text: 'The price list says $33.10, so the line was flagged and a person approved the right price.',
      alt: 'Estimate 1002 in QuickBooks Online: the same five lines filled in, with glass cleaner at 33.10 marked',
      wide: { src: '/images/distributors/estimate-1002-wide-v1.webp', width: 1200, height: 864 },
      phone: { src: '/images/distributors/estimate-1002-phone-v1.webp', width: 676, height: 504 },
    },
  ],
} as const;

/**
 * What the customer does and when they first see it work, beside the price. The same facts as the
 * "What happens after the call?" answer below.
 */
export const DISTRIBUTOR_PLAN = [
  {
    when: 'You give us',
    what: 'Access to QuickBooks or Fishbowl, the orders inbox, 30 to 50 sample orders and your price lists.',
  },
  {
    when: 'Before go-live',
    what: 'Three days of drafts next to your team’s own orders, so you can compare them.',
  },
  { when: 'Day 14', what: 'You switch it on and pay the second 50%.' },
] as const;

/** One clerk's median pay (BLS, May 2025) over 52 weeks: the price in weeks of wages. */
export const PRICE_IN_CLERK_WEEKS = Math.round(DISTRIBUTOR_PRICES.firstAutomation / (46170 / 52));

export const DISTRIBUTOR_PRICE_NOTES = {
  payment: '50% to start. The other 50% only once it’s live.',
  anchor: `About ${PRICE_IN_CLERK_WEEKS} weeks of one order clerk’s pay (US median, BLS May 2025).`,
  next: `Later, if you want them: price-list emails to customers, stock feeds to customers, or supplier POs, ${formatUsd(DISTRIBUTOR_PRICES.extraWorkflow)} each.`,
} as const;

/**
 * The offer, laid out as the sales order a distributor's team would approve. Same items as the
 * approved offer (23 Dec 2026); `amount` null means included in the price.
 */
export const DISTRIBUTOR_ORDER_LINES: readonly {
  item: string;
  note?: string;
  amount: number | null;
}[] = [
  {
    item: 'PO-to-order automation',
    note: "Emailed POs in, checked drafts out. Set up for your top 10–20 customers' formats.",
    amount: DISTRIBUTOR_PRICES.firstAutomation,
  },
  { item: 'Test run on 30–50 of your real orders', amount: null },
  { item: 'Three days alongside your order desk before go-live', amount: null },
  { item: 'Fixes for our own bugs for 30 days', amount: null },
  {
    item: 'Monitoring for 30 days',
    note: `Then ${formatUsd(DISTRIBUTOR_PRICES.monitoringPerMonth)} a month, only if you want it.`,
    amount: null,
  },
];

/**
 * Terms approved by Waris on 23 Dec 2026; the "pay nothing" framing (same terms: the deposit comes
 * back and the second 50% is never due) approved on 24 Dec. US ad rules want the headline and terms
 * to agree.
 */
export const DISTRIBUTOR_GUARANTEE = {
  title: 'Live in 14 days, or you pay nothing',
  /** The two lines of the stamp on the sales order. */
  stamp: ['Live in 14 days', 'or you pay nothing'],
  line: "The 14 days start when we have access to your system and your sample orders. If the automation isn't live and passing the checks in your written scope within 21 days of that, ask for your deposit back. You'll get all of it, and you owe nothing.",
  terms: [
    'Covers the order formats listed in your scope.',
    'Outages at Intuit or Fishbowl, and approvals only you can give, pause the clock.',
    'The refund goes back the way you paid, within 10 working days.',
  ],
} as const;

/**
 * Clients on camera, first in the reviews section. The videos are in the sales@ Drive folder
 * "Testimonials" (recorded 2025); web cuts, captions and the script that makes them are in
 * ~/stack360-crm/testimonials. Waris approved using them on this page (23 Dec 2026). Each quote
 * is word for word from the video. AutoBuffy goes first: it's the client closest to a distributor.
 */
export const DISTRIBUTOR_CLIENT_VIDEOS = [
  {
    title: 'testimonial-autobuffy',
    name: 'Chetan',
    role: 'CEO, AutoBuffy',
    detail: 'A US online auto parts store. Working with us for years.',
    quote:
      "I've been with them for years now, and I can tell you they're great, they're hardworking, they're loyal. They're some of the best developers I've ever met.",
    src: '/video/testimonial-autobuffy-chetan-v1.mp4',
    poster: '/video/testimonial-autobuffy-chetan-v1-poster.jpg',
    captions: '/video/testimonial-autobuffy-chetan-v1.vtt',
    length: '0:50',
  },
  {
    title: 'testimonial-john-olsson',
    name: 'John Olsson',
    role: 'Entrepreneur and designer',
    detail: 'Working with us for several years.',
    quote: "In the several years that we've worked together, they've never once let us down.",
    src: '/video/testimonial-john-olsson-v1.mp4',
    poster: '/video/testimonial-john-olsson-v1-poster.jpg',
    captions: '/video/testimonial-john-olsson-v1.vtt',
    length: '2:03',
  },
  {
    title: 'testimonial-e3dx',
    name: 'Markus Baldes',
    role: 'CEO, E3DX',
    detail: 'A digital events company.',
    quote:
      '… the whole Stack360 team helped us take our live streaming capabilities to the next level.',
    src: '/video/testimonial-e3dx-markus-baldes-v1.mp4',
    poster: '/video/testimonial-e3dx-markus-baldes-v1-poster.jpg',
    captions: '/video/testimonial-e3dx-markus-baldes-v1.vtt',
    length: '0:26',
  },
] as const;

/**
 * A named client with a number, shown first in the reviews section (HQ, 23 Dec 2026: competitors'
 * pages lead with named owners and their numbers; every quote here is anonymous). It stays null,
 * and the page shows nothing, until the client has approved the exact wording and their name in
 * writing.
 */
export const DISTRIBUTOR_RESULT: {
  /** The number, e.g. "3 hours". */
  figure: string;
  /** What the number is, e.g. "of order entry gone every day". */
  figureLabel: string;
  quote: string;
  name: string;
  /** Job title and company, e.g. "Operations Manager, Example Supply Co." */
  role: string;
} | null = null;

export const DISTRIBUTOR_FAQS = [
  {
    id: 'wrong-orders',
    question: 'Will it put wrong orders into QuickBooks?',
    answer:
      "It only creates drafts. A person approves each order, and any line it isn't sure about is flagged. For three days before go-live it runs next to your team, so you can compare its drafts with what they typed.",
  },
  {
    id: 'layouts',
    question: "Every customer's PO looks different.",
    answer:
      "That's expected. Your scope lists your top 10–20 customers' layouts, and we test on 30–50 of your real orders. New layouts can be added later.",
  },
  {
    id: 'fit',
    question: 'How do we know it will work for us?',
    answer:
      "It works best when 10 or more POs a day arrive by email, most of them from customers who order again and again, and your team types them into QuickBooks or Fishbowl. Bring three recent POs to the review. We'll go through them with you and tell you which ones the first build would cover, or tell you it isn't a fit.",
  },
  {
    id: 'next',
    question: 'What happens after the call?',
    answer:
      'Within two days you get a written scope with a fixed price. You give us access to QuickBooks or Fishbowl, the orders inbox, 30–50 sample orders and your price lists, and pay the first 50%. We build it in test mode on your sample orders, then it runs alongside your team on real orders for three days, with nothing posting on its own. On day 14 you switch it on and pay the second 50%.',
  },
  {
    id: 'desktop',
    question: "We're on an old version of QuickBooks Desktop.",
    answer:
      "Desktop connects through Intuit's Web Connector, which runs on your own Windows computer. We check your version and how we'd connect on the review call, before you pay anything.",
  },
  /*
   * QuickBooks Online's Sales Order API is a paid Premium API (Intuit partner tier Silver and up),
   * so QuickBooks Online builds make estimates. Waris chose this on 24 Dec 2026.
   */
  {
    id: 'order-type',
    question: 'Does it make a sales order or an estimate?',
    answer:
      'In QuickBooks Desktop and Fishbowl it makes a draft sales order. In QuickBooks Online it makes a draft estimate, which your team turns into an invoice when the order ships.',
  },
  {
    id: 'other-systems',
    question: 'We use NetSuite, Acumatica or something else.',
    answer:
      'Book the review anyway and tell us what you use. This fixed price covers QuickBooks and Fishbowl; other systems get a quote after the review.',
  },
  {
    // Confirmed true for this offer by Waris, 23 Dec 2026.
    id: 'stop',
    question: 'What if we stop working with you?',
    answer:
      'The automation stays yours. You get admin access to everything we set up and written notes on how it works, so your own developer could take it over. Monitoring is month to month, and you can cancel it whenever you like.',
  },
  {
    id: 'data',
    question: 'What about our data?',
    answer:
      "We work with logins you create and can remove at any time, and we'll sign your NDA before we see an order.",
  },
] as const;

export const DISTRIBUTOR_CLOSING = {
  title: "Bring three recent POs. We'll tell you in 20 minutes if this fits.",
  /** Who it's for, under the calendar heading and beside the last button (same threshold as the 'fit' FAQ). */
  fit: 'For distributors on QuickBooks or Fishbowl with 10 or more emailed orders a day.',
  cta: 'Book my free order-desk review',
} as const;
