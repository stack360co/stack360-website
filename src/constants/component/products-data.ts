import type { FaqItem } from '@/components/pages/our-work/shared/FaqAccordion';
import type { SectionHubProps } from '@/components/shared/SectionHub';
import type { CapabilitySlug } from '@/constants/component/what-we-build-data';

/**
 * Stack360's own products (HQ for Waris, 29 Dec 2026: "make a page for products and list timelinks
 * on it"). Only TimeLinks is listed: no other product or "coming soon" card until Waris names one.
 *
 * TimeLinks rules (timelinks.io's docs/SITE-FACTS.md): spell it "TimeLinks", UK English, teams first,
 * never the word "free", and no TimeLinks price as text: prices come from the app and depend on the
 * visitor's country, so the page links to TimeLinks' own pricing page. No invented users, reviews,
 * ratings or customer names, and only features TimeLinks itself describes.
 */
export const TIMELINKS_URLS = {
  site: 'https://timelinks.io',
  pricing: 'https://timelinks.io/pricing',
  download: 'https://timelinks.io/download',
  trial: 'https://app.timelinks.io/register',
} as const;

export const PRODUCTS_HUB: SectionHubProps = {
  crumb: 'Products',
  title: 'Software we make',
  highlight: 'and run ourselves.',
  description:
    'Most of the software we build belongs to our clients. Our products are the exception: Stack360 builds, runs and sells them under its own name.',
  exploreBlurb: 'Each product has its own website, where you can try it.',
  chapters: [
    {
      title: 'TimeLinks',
      blurb:
        'Time tracking software for teams that bill clients: hours by client and project, on macOS, Windows and Linux.',
      href: '/products/timelinks',
      cta: 'About TimeLinks',
    },
  ],
  cta: {
    title: 'Want a product of your own built?',
    description:
      'We build subscription software for clients too, from the first version to a live platform.',
    primary: { label: 'Start a conversation', href: '/contact' },
    secondary: { label: 'SaaS development', href: '/what-we-build/saas' },
  },
};

interface ProductImage {
  src: string;
  width: number;
  height: number;
}

/**
 * One example view of a product: a desktop picture and a narrower phone picture of the same
 * panel, so the text in it stays readable on a phone.
 */
export interface ProductScreenshot {
  title: string;
  description: string;
  caption: string;
  alt: string;
  desktop: ProductImage;
  phone: ProductImage;
  /** A wide panel: on large screens its text sits above it and it takes the full width. */
  wide?: boolean;
}

export interface ProductPageData {
  /** Where the page lives, for links and structured data. */
  path: string;
  name: string;
  logo: { src: string; width: number; height: number };
  hero: {
    eyebrow: string;
    title: string;
    highlight: string;
    description: string;
    primary: { label: string; href: string };
  };
  glance: {
    title: string;
    intro: string;
    items: readonly { label: string; value: string }[];
    actions: readonly { label: string; href: string }[];
    note: { text: string; link: { label: string; href: string } };
  };
  screens: { title: string; intro: string; items: readonly ProductScreenshot[] };
  features: {
    title: string;
    intro: string;
    items: readonly { title: string; description: string }[];
  };
  audiences: {
    title: string;
    intro: string;
    items: readonly { title: string; description: string }[];
    note: string;
  };
  maker: { title: string; paragraphs: readonly string[]; link: { label: string; href: string } };
  faqs: { title: string; intro: string; items: readonly FaqItem[] };
  related: { title: string; intro: string; services: readonly CapabilitySlug[] };
  cta: {
    title: string;
    description: string;
    primary: { label: string; href: string };
    secondary: { label: string; href: string };
  };
}

/** Feature wording follows timelinks.io (lib/content/features.ts and the plan lists, 15 Dec 2026). */
export const TIMELINKS_PAGE: ProductPageData = {
  path: '/products/timelinks',
  name: 'TimeLinks',
  logo: { src: '/products/timelinks/timelinks-logo.svg', width: 138, height: 30 },
  hero: {
    eyebrow: 'Products · TimeLinks',
    title: 'TimeLinks: time tracking',
    highlight: 'for teams that bill clients.',
    description:
      'TimeLinks is the time tracking software we make for teams that bill clients for their time. A desktop app records each person’s hours, idle time and client project while they work, and a web dashboard turns them into reports by member, day, project or client.',
    primary: { label: 'Visit timelinks.io', href: TIMELINKS_URLS.site },
  },
  glance: {
    title: 'TimeLinks at a glance',
    intro:
      'It records the day while your team works, so every hour reaches the right client’s invoice.',
    items: [
      { label: 'Runs on', value: 'macOS, Windows and Linux' },
      { label: 'Tracks time by', value: 'Client and project' },
      { label: 'Screenshots', value: 'Off by default' },
      { label: 'Trial', value: '14 days' },
    ],
    actions: [
      { label: 'Start 14-day trial', href: TIMELINKS_URLS.trial },
      { label: 'See pricing', href: TIMELINKS_URLS.pricing },
    ],
    note: {
      text: 'Every plan has a 14-day trial except Enterprise. Plans are billed monthly, and TimeLinks shows their prices in your own currency on its',
      link: { label: 'pricing page', href: TIMELINKS_URLS.pricing },
    },
  },
  // Captured on 29 Dec 2026 from timelinks.io's own example panels (the made-up team "Northwind
  // Labs"): no real person's day or Stack360's own hours (HQ, 29 Dec). Desktop at 1280 px and phone
  // at 390 px, both at 2x.
  screens: {
    title: 'What TimeLinks shows you',
    intro:
      'Three views as timelinks.io shows them, with example data: the people, clients and figures are made up.',
    items: [
      {
        title: 'The team’s day',
        description:
          'Who’s tracking right now, the team’s hours today and this week, the last seven days at a glance and each person’s time so far.',
        caption: 'Example data: the dashboard of a made-up team, Northwind Labs.',
        alt: 'Example TimeLinks dashboard for a made-up team, Northwind Labs: 3 people online, 83% productivity, 18 hours 5 minutes active today, a chart of the last 7 days, and today’s time for Emma Clarke, James Porter, Kate Miller and Daniel Brooks.',
        desktop: {
          src: '/products/timelinks/example-dashboard-desktop.png',
          width: 1712,
          height: 836,
        },
        phone: { src: '/products/timelinks/example-dashboard-phone.png', width: 708, height: 1420 },
      },
      {
        title: 'One person’s day',
        description:
          'Active time, productive time and how far the day is from the required hours, with the activity in each hour and the busiest one.',
        caption: 'Example data: one day for Emma Clarke, an example team member.',
        alt: 'Example TimeLinks activity view for Emma Clarke on Tuesday 8 December: 6 hours 42 minutes active, 83% productivity, 1 hour 18 minutes short of the required 8 hours, activity for each hour from 09:00 to 17:00, and a peak hour of 11:00 to 12:00.',
        desktop: {
          src: '/products/timelinks/example-activity-desktop.png',
          width: 1636,
          height: 604,
        },
        phone: { src: '/products/timelinks/example-activity-phone.png', width: 624, height: 1158 },
      },
      {
        title: 'Hours by client, then the invoice',
        description:
          'A month’s tracked hours for each client and project, and the draft invoice made from one client’s hours. Client invoices come with Advanced, Growth and Premium.',
        caption: 'Example data: a month for four made-up clients.',
        alt: 'Example TimeLinks time summary for November 2026 by client: Brightwave Health 142 hours 30 minutes, Kestrel Retail 84 hours 10 minutes, Dunes Logistics 61 hours 15 minutes and Harbour & Co 18 hours 30 minutes, 306 hours 25 minutes in all, beside a draft invoice for Brightwave Health.',
        desktop: {
          src: '/products/timelinks/example-billing-desktop.png',
          width: 2328,
          height: 752,
        },
        phone: { src: '/products/timelinks/example-billing-phone.png', width: 708, height: 1410 },
        wide: true,
      },
    ],
  },
  features: {
    title: 'What TimeLinks does',
    intro:
      'Automatic tracking, manual entries and reports come with every plan. Some features come with the Advanced, Growth and Premium plans, as noted.',
    items: [
      {
        title: 'Automatic time tracking',
        description:
          'The desktop app records tracked time and idle time in the background, against the project you choose.',
      },
      {
        title: 'Project time tracking',
        description:
          'Time is filed by client and project, with the hours and members for each one. Budgets and overrun alerts come with Advanced, Growth and Premium.',
      },
      {
        title: 'App usage tracking',
        description:
          'How long each person spends in each application. It never records what anyone types. On Advanced, Growth and Premium.',
      },
      {
        title: 'Website tracking',
        description:
          'Time spent on websites by domain, with the TimeLinks browser extension. It stays off until you turn it on. On Advanced, Growth and Premium.',
      },
      {
        title: 'Optional screenshots',
        description:
          'Off by default. You choose how often they’re taken and whether they’re blurred. On Advanced, Growth and Premium.',
      },
      {
        title: 'Manual time entry',
        description:
          'Add calls, meetings and other work away from the computer. It counts in the same totals as tracked time.',
      },
      {
        title: 'Reports and exports',
        description:
          'Hours by member, day, project or client, and the apps and websites behind them. CSV exports on every plan; PDF and Excel on Advanced, Growth and Premium.',
      },
      {
        title: 'Client invoices',
        description:
          'Turn a client’s tracked hours into an invoice, saved as a PDF, at the project’s or the client’s hourly rate. On Advanced, Growth and Premium.',
      },
    ],
  },
  audiences: {
    title: 'Who it’s for',
    intro: 'Teams that sell their time to clients and need the hours to add up.',
    items: [
      {
        title: 'Software houses',
        description: 'Hours for each client project, ready to bill overseas clients.',
      },
      { title: 'Agencies', description: 'The hours used on each retainer and project.' },
      { title: 'Remote teams', description: 'The team’s week, without daily status calls.' },
    ],
    note: 'Freelancers are welcome too, on the Standard and Advanced plans.',
  },
  maker: {
    title: 'Made by Stack360',
    paragraphs: [
      'TimeLinks is made by Stack360, the company behind this site. We build and run it ourselves: the desktop apps, the web dashboard and timelinks.io.',
      'It’s the same work we do for clients: subscription software with accounts, teams, plans and billing, kept running after launch.',
    ],
    link: { label: 'SaaS development for your own product', href: '/what-we-build/saas' },
  },
  faqs: {
    title: 'TimeLinks questions',
    intro: 'For anything else, timelinks.io has a contact page for the TimeLinks team.',
    items: [
      {
        id: 'tl-what',
        question: 'What is TimeLinks?',
        answer:
          'TimeLinks is time tracking software for teams that bill clients for their time. A desktop app records each person’s hours, idle time and client project while they work, and a web dashboard turns them into reports by member, day, project or client.',
      },
      {
        id: 'tl-who',
        question: 'Who makes TimeLinks?',
        answer:
          'Stack360, the software company behind this site. TimeLinks has its own website, timelinks.io, where you can start a trial, download the apps and contact the team.',
      },
      {
        id: 'tl-platforms',
        question: 'Which computers does TimeLinks run on?',
        answer:
          'There are desktop apps for macOS (Apple silicon and Intel), Windows 10 and later, and Linux (64-bit AppImage). A browser extension adds website tracking, and the reports are in a web dashboard. There is no mobile app.',
      },
      {
        id: 'tl-price',
        question: 'How much does TimeLinks cost?',
        answer:
          'It depends on the plan and on your country. There are plans per person and plans for a whole team, all billed monthly, and the pricing page on timelinks.io shows them in your own currency.',
      },
      {
        id: 'tl-trial',
        question: 'Is there a trial?',
        answer:
          'Yes. Every plan except Enterprise comes with a 14-day trial, which you start at app.timelinks.io/register. Enterprise is arranged with the TimeLinks sales team.',
      },
      {
        id: 'tl-screenshots',
        question: 'Does TimeLinks take screenshots?',
        answer:
          'Only if you turn them on. Screenshots are off by default, can be blurred, and come with the Advanced, Growth and Premium plans.',
      },
    ],
  },
  related: {
    title: 'Building a product of your own?',
    intro: 'The services behind TimeLinks, for software you want built for your business.',
    services: ['saas', 'web-apps', 'software-maintenance'],
  },
  cta: {
    title: 'Try TimeLinks with your team.',
    description: 'Read more, download the apps and see the plans on timelinks.io.',
    primary: { label: 'Visit timelinks.io', href: TIMELINKS_URLS.site },
    secondary: { label: 'Start 14-day trial', href: TIMELINKS_URLS.trial },
  },
};
