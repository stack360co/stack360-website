import type { NichePageData } from '@/constants/component/who-we-help-niche-types';

/**
 * /who-we-help/letting-agents: the indexed page for UK letting agents, the January 2027 cold email
 * niche (Waris, 8 Dec 2026: "Yes, both"). It makes the same checked claims as the #lettings section
 * of /lp/automation, but shows no prices and doesn't link to the /lp page.
 *
 * Rules:
 * - Register facts are GOV.UK's (linked; re-checked 8 Dec 2026). Leave out the registration fee
 *   and any fines: only secondary sources give them. Add no more facts without a source.
 * - None of our projects is in lettings, so there is no lettings case study. The proof is our
 *   closest work, labelled as that. Never imply we have letting-agent clients.
 * - We collect documents for referencing and right to rent; never say we run those checks.
 * - No named property software (no integration claims), no UK office or UK team claim.
 */
export const LETTING_AGENTS_PAGE: NichePageData = {
  hero: {
    eyebrow: 'Who We Help',
    title: 'Automation for UK',
    highlight: 'letting agents.',
    description:
      'Certificate expiry reminders, rental register updates queued for the right person, landlord nudges and enquiry alerts that reach someone straight away. For letting and property management agents in England.',
    cta: { label: 'Book a free automation review', href: '/contact' },
  },
  jobs: {
    title: 'What we automate for letting agents',
    intro:
      'The admin that fills a lettings team’s week. Every run is logged, a failure alerts a person instead of failing silently, and a person can override each automation.',
    items: [
      {
        title: 'Certificate dates, read for you',
        description:
          'Expiry dates read from each gas safety certificate, EICR and EPC as it arrives, so nobody types them into a spreadsheet.',
      },
      {
        title: 'Reminders before anything expires',
        description:
          'The contractor and the landlord get a reminder before a certificate runs out, and your team sees which properties are next.',
      },
      {
        title: 'Register updates queued',
        description:
          'A renewal, a rent change, new occupants or a new certificate queues that property’s register update for the right person, inside the 28 days.',
      },
      {
        title: 'Enquiries that reach someone',
        description:
          'Every viewing request and out-of-hours enquiry is logged the moment it arrives and the right person is alerted, so nothing waits until the morning.',
      },
      {
        title: 'Tenant and landlord onboarding',
        description:
          'Application forms and secure uploads for the documents your referencing and right to rent checks need. You run the checks; the details land in your systems once.',
      },
      {
        title: 'Syncs so nobody retypes data',
        description:
          'Data moves between the systems you already use, so the same tenancy details aren’t keyed in twice.',
      },
    ],
  },
  rules: {
    id: 'register',
    eyebrow: 'Register your rental property',
    title: 'The rental register adds a 28-day update to every change',
    intro:
      'England’s Register your rental property service opens region by region from 15 December 2026. Landlords start each registration. Agents can then add the tenancy details and the gas safety, EICR and EPC certificates through a link for each property. The details must be kept up to date within 28 days of any change, such as new occupants, a rent change or a replaced certificate, and agents can send those updates for landlords.',
    tableTitle: 'Each region’s registration window',
    rows: [
      { label: 'West Midlands', value: '15 Dec 2026 to 14 Mar 2027' },
      { label: 'East of England', value: '15 Jan to 14 Apr 2027' },
      { label: 'East Midlands', value: '15 Feb to 14 May 2027' },
      { label: 'South East', value: '15 Mar to 14 Jun 2027' },
      { label: 'Yorkshire and Humberside', value: '15 Apr to 14 Jul 2027' },
      { label: 'North West', value: '15 May to 14 Aug 2027' },
      { label: 'North East', value: '15 Jun to 14 Sep 2027' },
      { label: 'London', value: '15 Jul to 14 Oct 2027' },
      { label: 'South West', value: '15 Aug to 14 Nov 2027' },
    ],
    sources: [
      {
        label:
          'GOV.UK: Register your rental property service, guidance for letting agents and property managers (29 October 2026)',
        href: 'https://www.gov.uk/guidance/register-your-rental-property-service-guidance-for-letting-agents-and-property-managers',
      },
    ],
    buildTitle: 'What we automate around the register',
    build: [
      'Expiry dates read from each new gas safety certificate, EICR and EPC, with that property’s register update queued for the right person.',
      'Reminders to the contractor and the landlord before a certificate expires.',
      'A nudge to landlords who haven’t registered before their region’s deadline.',
      'A list for your team of which properties have an update due, and by when.',
    ],
    note: 'Updates still go through each property’s GOV.UK link. The automations make sure the right person knows when one is due, and every run is logged.',
  },
  proof: {
    title: 'Work we have built',
    intro:
      'Our closest projects: reading documents, sending alerts and running client portals. Luxe Excursions is a UK company; NPTAAS and the bookkeeping firm are in the US. The same building blocks run a lettings team’s certificates, enquiries and onboarding.',
    items: [
      {
        client: 'Natif.ai',
        context: 'Document processing',
        metric: 'Scans + handwriting',
        metricLabel: 'Read automatically',
        description:
          'AI that pulls the fields out of invoices, forms and low-quality scans, so staff stop keying them in. A person reviewed every extraction before it was used.',
      },
      {
        client: 'Luxe Excursions',
        context: 'UK tour company in Tenerife',
        metric: '75% → 0%',
        metricLabel: 'Booking refusals',
        description:
          'Guests choose their activities and pay online, and the booking and tickets follow on their own. Staff get an email the moment a booking is paid.',
      },
      {
        client: 'A US bookkeeping firm',
        context: 'Leads from Meta, LinkedIn, Google Ads, the website and calls',
        metric: 'Text + email',
        metricLabel: 'Sent to every new lead straight away',
        description:
          'Each new lead gets a text and an email immediately and is assigned to a rep, and the follow-up stops when the lead replies. We configured an existing tool instead of building a CRM.',
      },
      {
        client: 'NPTAAS',
        context: 'US accounting, tax and audit firm',
        metric: 'Weeks → days',
        metricLabel: 'Client review process',
        description:
          'We build its multi-tenant platform, which cut a client review process from weeks to days. Clients fill in onboarding questionnaires, upload documents securely and chat with the firm.',
      },
    ],
  },
  faqs: {
    title: 'Questions letting agents ask',
    intro: 'Straight answers before you book.',
    items: [
      {
        id: 'lettings-register',
        question: 'Do you register properties or send register updates for us?',
        answer:
          'No. Landlords start each registration on GOV.UK, and agents can add and update the details through the link for each property. We automate the work around it: reading certificate expiry dates, reminding contractors and landlords, and telling the right person when a property’s update is due.',
      },
      {
        id: 'lettings-tools',
        question: 'Which tools can you connect?',
        answer:
          'Tools with an API, such as property management systems, CRMs, email, calendars, forms, e-signature and document storage. We check your tools in the free review, and if one has no API, we say so. We build in n8n, Make or Zapier, or as code, and n8n can run on your own servers.',
      },
      {
        id: 'lettings-data',
        question: 'How do you keep landlord and tenant data safe under UK GDPR?',
        answer:
          'We build in accounts you own, and n8n can run on your own servers, so landlord and tenant data stays in systems you control. We work through access you grant and can remove at any time, each automation only reaches the data it needs, and every run is logged. Before any personal data goes to an outside service, such as an AI model, we agree it with you. Our privacy notice sets out how we handle personal data.',
      },
      {
        id: 'lettings-cost',
        question: 'How much does it cost?',
        answer:
          'Every automation is a fixed price, agreed up front after a free 20-minute review, and you own every account and workflow. Larger projects, such as a landlord portal, are quoted after the review.',
      },
      {
        id: 'lettings-time',
        question: 'How long does it take?',
        answer:
          'A single automation goes live in about a week, and three connected automations in 2–3 weeks. You get a written plan with milestones within two business days of the free review.',
      },
      {
        id: 'lettings-experience',
        question: 'What similar work have you done?',
        answer:
          'Our closest work is reading documents and sending alerts. For Natif.ai, we built AI that pulls the fields out of forms and low-quality scans, the same job as reading a certificate’s expiry date. For Luxe Excursions, a UK company, bookings and tickets follow on their own once a guest pays, and staff get an email the moment a booking is paid. For a US bookkeeping firm, every new lead gets a text and an email straight away and goes to a named person.',
      },
      {
        id: 'lettings-nations',
        question: 'What about lets in Wales or Scotland?',
        answer:
          'The Register your rental property service is for England. For lets in Wales or Scotland, tell us the rules you work to in the free review, and we build the reminders around them.',
      },
      {
        id: 'lettings-who',
        question: 'Who is Stack360?',
        answer:
          'Stack360 Ltd is a UK company. We have delivered 200+ projects since 2019 for UK and US businesses, and a founder and a senior engineer join the first call.',
      },
    ],
  },
  related: {
    title: 'Services letting agents ask us for',
    intro: 'Usually it starts with the certificates and the enquiries that arrive out of hours.',
    services: ['automation', 'ai-solutions', 'crm', 'web-apps'],
  },
  cta: {
    title: 'Ready to stop tracking certificates by hand?',
    description:
      'Book a free 20-minute automation review. Tell us one job your lettings team repeats, and we’ll show you what to automate first.',
    primary: { label: 'Book a free automation review', href: '/contact' },
    secondary: { label: 'Our automation services', href: '/what-we-build/automation' },
  },
};
