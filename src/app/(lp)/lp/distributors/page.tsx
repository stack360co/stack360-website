import type { Metadata } from 'next';
import DistributorsPage from '@/components/pages/lp/distributors/DistributorsPage';
import { pageMeta } from '@/constants/seo';

/**
 * The Meta landing page for US wholesale distributors (HQ, 23 Dec 2026). A static route beside
 * /lp/[slug]: it has its own layout (video, calendar, client videos) instead of an LP_VARIANTS entry.
 * distributors.stack360.co shows this page (src/constants/subdomains.ts, next.config.ts).
 */
const base = pageMeta({
  absoluteTitle: 'Stop retyping customer POs | Stack360',
  description:
    'Emailed purchase orders become checked draft orders in QuickBooks or Fishbowl. Live in 14 days, or you pay nothing. Free 20-minute review.',
  path: '/lp/distributors',
});

/** The address the ads use. */
const SUBDOMAIN_URL = 'https://distributors.stack360.co/';

/**
 * The link preview when someone shares the page: the video's title frame cropped to 1200×630, in place
 * of the site-wide agency image (Waris, 28 Dec 2026). A new image gets a new file name (CDN cache).
 */
const SHARE_IMAGE = {
  url: '/og/distributors-v1.jpg',
  width: 1200,
  height: 630,
  alt: 'Stop retyping customer POs: a draft estimate with one flagged price, approved into QuickBooks',
};

export const metadata: Metadata = {
  ...base,
  alternates: { canonical: SUBDOMAIN_URL },
  openGraph: { ...base.openGraph, url: SUBDOMAIN_URL, images: [SHARE_IMAGE] },
  twitter: { ...base.twitter, images: [SHARE_IMAGE.url] },
  // Ads traffic only, as with the other /lp pages.
  robots: { index: false, follow: true },
};

export default function Page() {
  return <DistributorsPage />;
}
