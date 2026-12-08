import type { NichePageData } from '@/constants/component/who-we-help-niche-types';

/**
 * /who-we-help/benefits-brokers: the indexed page for US employee benefits brokers, the January
 * 2027 cold email niche (Waris, 8 Dec 2026: "Yes, both"). US spelling and US date format, since
 * the readers are US firms.
 *
 * Rules:
 * - None of our projects is a benefits brokerage, so there is no broker case study. The proof is
 *   our closest work, labelled as that. Never imply broker clients, results or time savings
 *   (the cold email chat's rule too).
 * - No named broker or enrollment platforms (no integration claims), no BAA or HIPAA claims.
 * - The plan deadlines are from the CMS pages linked (read 8 Dec 2026). The IRS ACA reporting
 *   dates are left out: the IRS page read that day still gave January 31 and a 250-return
 *   e-file threshold, which looked out of date. Add no more dates without a primary source.
 * - We automate reminders and data work; clients and the broker send every notice and filing.
 */
export const BENEFITS_BROKERS_PAGE: NichePageData = {
  hero: {
    eyebrow: 'Who We Help',
    title: 'Automation for employee',
    highlight: 'benefits brokers.',
    description:
      'Group quotes built from a confirmed census, your standard plans from each carrier side by side, renewals tracked to their dates and voluntary benefits followed up all year. For US employee benefits agencies.',
    cta: { label: 'Book a free 20-minute call', href: '/contact' },
  },
  // Ordered by what brokers asked for in their replies to our emails (Jul–Oct 2026, cold email
  // chat, 8 Dec): quoting, the census check, plan comparisons, renewals, cross-group reports,
  // voluntary benefits. Nobody asked about claims analytics or benchmarking, so neither is here.
  jobs: {
    title: 'What we automate for benefits brokers',
    intro:
      'The quoting and renewal work that piles up every season, for new groups and renewals alike. Every run is logged, a failure alerts a person instead of failing silently, and a person checks anything that goes to a client.',
    items: [
      {
        title: 'Group quotes without the rebuild',
        description:
          'For a renewal or a new group, the request for each carrier in your market is built from one confirmed census, and the quotes that come back land in one place instead of a dozen inboxes.',
      },
      {
        title: 'Census confirmed before you quote',
        description:
          'The current census goes to the employer to confirm adds and terms. The confirmed file is turned into each carrier’s format, with missing dates of birth, ZIP codes and coverage tiers flagged.',
      },
      {
        title: 'Your standard plans side by side',
        description:
          'AI reads the benefits and premiums from each carrier’s quote into a comparison of your standard plans. Your team still reviews the full proposal, and a person checks the comparison before a client sees it.',
      },
      {
        title: 'Renewals tracked to their dates',
        description:
          'Each group’s renewal date sets its tasks: census requests, carrier follow-ups and client meetings, with the account manager alerted when one is due.',
      },
      {
        title: 'Reports across all your groups',
        description:
          'Exports from your benefits administration platform feed one report across every group, and the carrier files they need, with any mismatch flagged for a person.',
      },
      {
        title: 'Voluntary benefits followed up',
        description:
          'Employees who didn’t enroll in voluntary accident, critical illness, cancer or life cover get follow-ups through the year, on the schedule you agree with each employer.',
      },
    ],
  },
  rules: {
    id: 'deadlines',
    eyebrow: 'Plan deadlines',
    title: 'Deadlines your employer clients’ plans run on',
    intro:
      'Group health plans carry yearly notice and filing deadlines that employer clients ask their broker about. These are the dates as CMS states them.',
    tableTitle: 'Yearly dates from CMS',
    stacked: true,
    rows: [
      {
        label: 'Before October 15 each year',
        value: 'Medicare Part D creditable coverage notices to Medicare-eligible individuals',
      },
      {
        label: 'Within 60 days of the plan year’s start',
        value: 'Creditable coverage disclosure to CMS',
      },
      {
        label: 'December 31 each year',
        value: 'Gag clause prohibition compliance attestation, from plans and issuers',
      },
    ],
    sources: [
      {
        label: 'CMS: Creditable coverage',
        href: 'https://www.cms.gov/medicare/employers-plan-sponsors/creditable-coverage',
      },
      {
        label: 'CMS: Gag clause prohibition compliance attestation',
        href: 'https://www.cms.gov/marketplace/about/oversight/other-insurance-protections/gag-clause-prohibition-compliance-attestation',
      },
    ],
    buildTitle: 'What we automate around them',
    build: [
      'A deadline calendar for each employer group, built from its plan year.',
      'Reminders to the client and the account manager before each notice or attestation is due.',
      'A list for your team of which groups are done and which are still waiting on the client.',
    ],
    note: 'Your clients and your team still send each notice and filing. The automations make sure nobody misses the date. This isn’t legal or compliance advice.',
  },
  proof: {
    title: 'Work we have built',
    intro:
      'Our closest projects: reading documents, running client portals and following up leads for US firms. The same building blocks run a brokerage’s census files, quotes and renewals.',
    items: [
      {
        client: 'NPTAAS',
        context: 'US accounting, tax and audit firm',
        metric: 'Weeks → days',
        metricLabel: 'Client review process',
        description:
          'We build its multi-tenant platform, which cut a client review process from weeks to days. Clients fill in onboarding questionnaires, upload documents securely and chat with the firm, and everyone assigned to a client is notified.',
      },
      {
        client: 'Natif.ai',
        context: 'Document processing',
        metric: 'Scans + handwriting',
        metricLabel: 'Read automatically',
        description:
          'AI that pulls the fields out of invoices, forms and low-quality scans, so staff stop keying them in. A person reviewed every extraction before it was used.',
      },
      {
        client: 'A US bookkeeping firm',
        context: 'Leads from Meta, LinkedIn, Google Ads, the website and calls',
        metric: 'Text + email',
        metricLabel: 'Sent to every new lead straight away',
        description:
          'Each new lead gets a text and an email immediately and is assigned to a rep, and the follow-up stops when the lead replies. We configured an existing tool instead of building a CRM.',
      },
    ],
  },
  faqs: {
    title: 'Questions benefits brokers ask',
    intro: 'Straight answers before you book.',
    items: [
      {
        id: 'brokers-replace',
        question: 'Do you replace our agency management or benefits administration platform?',
        answer:
          'No. We connect the tools you already use and automate the work between them: census checks, group quotes, plan comparisons, renewal tasks and reports across your groups.',
      },
      {
        id: 'brokers-tools',
        question: 'Which tools can you connect?',
        answer:
          'Tools with an API or a regular export, such as agency management systems, benefits administration platforms, CRMs, email, calendars, forms, e-signature and document storage. We check your tools in the free call, and if one has neither, we say so. We build in n8n, Make or Zapier, or as code, and n8n can run on your own servers.',
      },
      {
        id: 'brokers-data',
        question: 'How do you handle census and plan data?',
        answer:
          'Census files hold personal details, so we build in accounts you own, and n8n can run on your own servers. We work through access you grant and can remove at any time, each automation only reaches the data it needs, and every run is logged. Before any personal data goes to an outside service, such as an AI model, we agree it with you. Tell us the rules your clients’ plans set, and we build to them.',
      },
      {
        id: 'brokers-ai',
        question: 'Can AI read carrier quotes accurately?',
        answer:
          'AI pulls the plan details and rates from each quote, plain code does every calculation, and a person reviews the comparison before it goes to a client. A quote that doesn’t read cleanly is flagged for a person instead of guessed.',
      },
      {
        id: 'brokers-filing',
        question: 'Do you send notices or attestations for our clients?',
        answer:
          'No. Your clients and your team send each notice and filing. We automate the calendar and the reminders around them.',
      },
      {
        id: 'brokers-cost',
        question: 'How much does it cost?',
        answer:
          'Each project is quoted after a free 20-minute call, once we’ve seen the work and your tools, and the price is agreed before any work starts. You own every account and everything we build for you, including the source code.',
      },
      {
        id: 'brokers-time',
        question: 'How long does it take?',
        answer:
          'You get a written plan with milestones within two business days of the free call. A single automation goes live in about a week; a larger build, such as a client portal, follows the milestones in the plan.',
      },
      {
        id: 'brokers-experience',
        question: 'What similar work have you done?',
        answer:
          'For NPTAAS, a US accounting, tax and audit firm, we build a multi-tenant client portal with onboarding questionnaires, secure document upload, staff roles, chat and notifications, and it cut a client review process from weeks to days. For Natif.ai, we built AI that pulls the fields out of forms and low-quality scans. For a US bookkeeping firm, every new lead gets a text and an email straight away and goes to a named person.',
      },
      {
        id: 'brokers-who',
        question: 'Who is Stack360?',
        answer:
          'Stack360 Ltd is a UK company. We have delivered 200+ projects since 2019 for UK and US businesses, and a founder and a senior engineer join the first call.',
      },
    ],
  },
  related: {
    title: 'Services benefits brokers ask us for',
    intro: 'Usually it starts with the census and the quotes that come round every renewal.',
    services: ['automation', 'ai-solutions', 'custom-software', 'crm'],
  },
  cta: {
    title: 'Ready to stop rebuilding every group quote by hand?',
    description:
      'Book a free 20-minute call. Tell us one job your team repeats every renewal, and we’ll show you what to automate first.',
    primary: { label: 'Book a free 20-minute call', href: '/contact' },
    secondary: { label: 'Our automation services', href: '/what-we-build/automation' },
  },
};
