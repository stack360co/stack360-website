import { SITE_PROFILES, SITE_URL } from '@/constants/site';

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
 * The 90-second video (made 23 Dec 2026; source files in ~/stack360-crm/youtube/brag/distributors).
 * Captions are burned into both cuts, so there is no separate captions track. The CDN caches files
 * in /public, so a new cut gets a new file name (-v3) instead of replacing this one.
 */
export const DISTRIBUTOR_VIDEO = {
  /** The name GA4's video events carry. */
  title: 'distributors-vsl',
  src: '/video/distributors-vsl-v2.mp4',
  poster: '/video/distributors-vsl-v2-poster.jpg',
  /** The 4:5 cut for phones, with text sized to read in a phone-width player. */
  phoneSrc: '/video/distributors-vsl-phone-v1.mp4',
  phonePoster: '/video/distributors-vsl-phone-v1-poster.jpg',
  length: '1:31',
} as const;

// US-only campaign (Waris, 23 Dec 2026): no UK mentions on this page. The footer keeps the company
// details UK law requires on a company website.
/** Ratings and track record, shown under the hero and the case studies. */
export const DISTRIBUTOR_TRUST: readonly { label: string; href?: string }[] = [
  { label: '5.0 on Clutch', href: SITE_PROFILES.clutch },
  { label: '5.0 on G2', href: SITE_PROFILES.g2 },
  { label: 'Top Rated Plus, 100% Job Success on Upwork', href: SITE_PROFILES.upwork },
  { label: '200+ projects since 2019' },
];

export const DISTRIBUTOR_HERO = {
  eyebrow: 'For distributors on QuickBooks or Fishbowl',
  h1: 'Stop retyping customer POs.',
  subhead:
    'Every order your customers email, as a PDF, a spreadsheet or a plain email, becomes a checked draft sales order in QuickBooks or Fishbowl. Your team approves it instead of typing it.',
  guarantee: "Live in 14 days. If it isn't working by day 21, your deposit comes back.",
  cta: 'Book my free order-desk review',
  ctaNote:
    "A 20-minute video call. Bring three recent POs and we'll tell you straight if this fits.",
} as const;

/** The form's two qualifying questions, from the scorecard note (22 Dec). */
export const DISTRIBUTOR_SYSTEMS = [
  'QuickBooks Desktop Enterprise',
  'QuickBooks Desktop Pro or Premier',
  'QuickBooks Online',
  'Fishbowl',
  'Something else',
] as const;

export const DISTRIBUTOR_ORDER_VOLUMES = ['Under 10', '10–30', '30–100', 'Over 100'] as const;

export const DISTRIBUTOR_CALL_STEPS = [
  'We look at how orders reach you and where they end up.',
  "We check your QuickBooks or Fishbowl version and how we'd connect to it.",
  'You get a written scope with a fixed price and a go-live date.',
] as const;

/** US median pay for order clerks, $46,170 a year (BLS, May 2025), over 2,080 working hours. */
export const ORDER_CLERK_HOURLY = 46170 / 2080;

export const DISTRIBUTOR_ORDER_STEPS = [
  {
    title: 'We read it',
    body: 'PDFs, spreadsheets, the text of an email, even a phone photo of a printed PO.',
  },
  {
    title: 'We match their part numbers to yours',
    body: "Each customer's item codes are mapped to your item list once, then used on every order.",
  },
  {
    title: 'We check the price',
    body: "Every line is compared with that customer's price list. Differences are flagged before anything is created.",
  },
  {
    title: 'We create a draft sales order',
    body: 'In QuickBooks Desktop, QuickBooks Online or Fishbowl. Someone on your team approves it, then it posts.',
  },
] as const;

export const DISTRIBUTOR_INCLUDED = [
  'A working automation: emailed POs in, checked draft sales orders out, in QuickBooks or Fishbowl',
  "Set up for your top 10–20 customers' order formats",
  'Tested on 30–50 of your real orders before go-live',
  'Three days running alongside your order desk before you switch it on',
  'Fixes for our own bugs free for 30 days',
  `Monitoring free for the first 30 days, then ${formatUsd(DISTRIBUTOR_PRICES.monitoringPerMonth)} a month if you want it`,
] as const;

/** One clerk's median pay (BLS, May 2025) over 52 weeks: the price in weeks of wages. */
export const PRICE_IN_CLERK_WEEKS = Math.round(DISTRIBUTOR_PRICES.firstAutomation / (46170 / 52));

export const DISTRIBUTOR_PRICE_NOTES = {
  payment: '50% to start. The other 50% only once it’s live.',
  anchor: `About ${PRICE_IN_CLERK_WEEKS} weeks of one order clerk’s pay (US median, BLS May 2025).`,
  next: `Later, if you want them: price-list emails to customers, stock feeds to customers, or supplier POs, ${formatUsd(DISTRIBUTOR_PRICES.extraWorkflow)} each.`,
} as const;

/** Who the fixed price is for. A clear "not for you" builds more trust than a page for everyone. */
export const DISTRIBUTOR_FIT = {
  title: 'Is this for you?',
  good: [
    'Customers email you purchase orders as PDFs, spreadsheets or plain emails.',
    'Your team types them into QuickBooks Desktop, QuickBooks Online or Fishbowl.',
    'About 10 or more of those orders arrive on a normal day.',
  ],
  note: 'If your setup is different, or the numbers don’t add up for you, we’ll say so on the call.',
} as const;

/** Wording approved by Waris on 23 Dec 2026. US ad rules want the headline and terms to agree. */
export const DISTRIBUTOR_GUARANTEE = {
  title: 'Live in 14 days, or your deposit back',
  line: "The 14 days start when we have access to your system and your sample orders. If the automation isn't live and passing the checks in your written scope within 21 days of that, ask for your deposit back. You'll get all of it, and you owe nothing.",
  terms: [
    'Covers the order formats listed in your scope.',
    'Outages at Intuit or Fishbowl, and approvals only you can give, pause the clock.',
    'The refund goes back the way you paid, within 10 working days.',
  ],
} as const;

/** Only what stack360.co's own case studies already say about these clients. */
/**
 * From the team's public Upwork portfolios and work history (Awais, Ali, Azmat; checked 23 Dec
 * 2026) and the case studies on stack360.co. Hours are Upwork's own figures. Clients Upwork shows
 * without a name stay unnamed here.
 */
export const DISTRIBUTOR_PROOF_INTRO =
  'We’ve built software since 2019, shipped more than 200 projects, and spent more than 13,000 hours on the order, stock and document-checking systems below.';

export const DISTRIBUTOR_PROOF = [
  {
    client: 'AutoBuffy',
    tag: 'Stock updates',
    body: 'A US online auto parts store. Manual FTP and spreadsheet stock updates replaced with a real-time inventory service, plus fast part search on very large tables. 4,200+ hours.',
    href: `${SITE_URL}/our-work/case-studies/autobuffy`,
  },
  {
    client: 'Supplier automation for a Shopify store',
    tag: 'Orders and suppliers',
    body: 'A supplier automation system connected to Shopify. The first build was rated 5.0, and the client kept us on: 1,280+ hours so far, still running.',
  },
  {
    client: 'Document checks for a services company',
    tag: 'Checking documents',
    body: 'Staff upload payroll, attendance, payment and tax files. The platform checks them against each other and flags every mismatch, with rules set per client. 3,000+ hours, still running.',
  },
  {
    client: 'BuffyHub',
    tag: 'Orders and stock',
    body: 'Stock, orders, brands and vendors in one back office, synced with Amazon, eBay and Walmart, with shipping through Shippo. 3,300+ hours.',
    href: `${SITE_URL}/our-work/case-studies/buffyhub`,
  },
  {
    client: 'Natif.ai',
    tag: 'Reading documents',
    body: 'Reads scans and handwriting and pulls out the fields. A person reviews each extraction before it’s used. 1,200+ hours with their engineering team.',
  },
  {
    client: 'Westar',
    tag: 'Fulfillment',
    body: 'One order and fulfillment pipeline fed by several online storefronts, built over six months.',
  },
] as const;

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

/**
 * Client reviews, word for word from the public review; shortened only with an ellipsis. Upwork
 * shows clients without their names, so these are credited by project, as Upwork shows them.
 * Naming a client next to a quote needs that client's OK. Checked on 23 Dec 2026 on the public
 * Upwork profiles (Awais: Shopify app, accounting firm, sports app; Ali and Azmat: auto parts
 * store, compliance software). Don't link Ali's or Azmat's Upwork profile from this page.
 */
export const DISTRIBUTOR_TESTIMONIALS = {
  featured: {
    quote:
      'This has been a substantial project covering Shopify, Meta integration, AWS infrastructure and ongoing product development, and the team have remained committed throughout. … They are responsive, open to feedback and willing to properly investigate issues rather than simply looking for the quickest answer. … We’re continuing to work together on the ongoing support and future development of our app, which is probably the strongest recommendation I can give.',
    who: 'Client, a Shopify app with Shopify and Meta Ads integrations',
    detail: 'Fixed-price build, then ongoing work',
    source: '5.0 review on Upwork',
  },
  grid: [
    {
      quote:
        'The attention to detail, strategy, and architecture that goes into development is not for a quick solution but a long term robust scalable solution. If you need a team that communicates fast, works hard, and delivers on time results with amazing quality…',
      who: 'Client, a US online auto parts store',
      detail: 'Two contracts, 4,200+ hours',
      source: '5.0 review on Upwork',
    },
    {
      quote:
        'The team did a spectacular job creating our web platform. I am blown away by the functionality. Everyone that has used it is completely impressed. I will be using them again for future projects.',
      who: 'Client, a US accounting, tax and audit firm',
      detail: '2,199 hours',
      source: '5.0 review on Upwork',
    },
    {
      quote:
        'They automated booking and ticket generation based on the excursions a person selects, and implemented a dynamic booking system and CMS. I value their technical knowledge, flawless communication, helpful answers, and proactive work with us toward a common goal.',
      who: 'Mitchell Woods, Director, Luxe Excursions Tenerife',
      detail: 'Booking automation and website',
      source: 'Verified review on G2',
      href: SITE_PROFILES.g2,
    },
  ],
  /** Short ones, under the grid. */
  short: [
    {
      quote:
        'They work hard and are always flexible. I really appreciate how they contribute ideas instead of just following instructions.',
      who: 'Client, a compliance software company',
      source: '5.0 review on Upwork',
    },
    {
      quote:
        'Their communication is top notch and they go above and beyond to ensure the project is completed successfully.',
      who: 'Client, a Ruby on Rails and React web app',
      source: '5.0 review on Upwork',
    },
  ],
  /** Beside the form: a short one, about doing what was agreed. */
  nearForm: {
    quote:
      'The team was incredibly well organized, efficient and able to accomplish everything we set out to do. I am super impressed by their work and will hire them again.',
    who: 'Client, a sports analytics app (hired us again for phase 2)',
    source: '5.0 review on Upwork',
  },
} as const;

export const DISTRIBUTOR_TIMELINE = [
  { when: 'Day 0', what: 'Free 20-minute review.' },
  {
    when: 'Days 1–2',
    what: 'Written scope, then access: QuickBooks or Fishbowl, the orders inbox, 30–50 sample orders, your price lists. You pay the first 50%.',
  },
  { when: 'Days 3–10', what: 'We build it in test mode on your sample orders.' },
  {
    when: 'Days 11–13',
    what: 'It runs alongside your team on real orders. Nothing posts on its own.',
  },
  { when: 'Day 14', what: 'You switch it on and pay the second 50%.' },
] as const;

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
    id: 'desktop',
    question: "We're on an old version of QuickBooks Desktop.",
    answer:
      "Desktop connects through Intuit's Web Connector, which runs on your own Windows computer. We check your version and how we'd connect on the review call, before you pay anything.",
  },
  {
    id: 'other-systems',
    question: 'We use NetSuite, Acumatica or something else.',
    answer:
      'Pick "Something else" on the form. This fixed price covers QuickBooks and Fishbowl; other systems get a quote after the review.',
  },
  {
    id: 'after',
    question: 'What does it cost after go-live?',
    answer: `Fixes for our own bugs are free for 30 days, and so is Monitoring. After that, Monitoring is ${formatUsd(DISTRIBUTOR_PRICES.monitoringPerMonth)} a month, monthly and optional: we watch the automation, fix what breaks and send you a monthly report. Extra workflows, such as price-list emails to customers, stock feeds or supplier POs, are ${formatUsd(DISTRIBUTOR_PRICES.extraWorkflow)} each.`,
  },
  {
    // Confirmed true for this offer by Waris, 23 Dec 2026.
    id: 'stop',
    question: 'What if we stop working with you?',
    answer:
      'The automation stays yours. You get admin access to everything we set up and written notes on how it works, so your own developer could take it over. Monitoring is month to month, and you can cancel it whenever you like.',
  },
  {
    id: 'who',
    question: 'Who are you?',
    answer:
      "Stack360, a software company. We've built software since 2019, shipped more than 200 projects, and are rated 5.0 on Clutch and G2.",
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
  /** Who it's for, beside the last button (same threshold as DISTRIBUTOR_FIT). */
  fit: 'For distributors on QuickBooks or Fishbowl with 10 or more emailed orders a day.',
  cta: 'Book my free order-desk review',
} as const;
