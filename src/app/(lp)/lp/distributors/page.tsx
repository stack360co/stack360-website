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
    'Emailed purchase orders become checked draft sales orders in QuickBooks or Fishbowl. Live in 14 days, or your deposit back. Free 20-minute review.',
  path: '/lp/distributors',
});

/** The address the ads use. */
const SUBDOMAIN_URL = 'https://distributors.stack360.co/';

export const metadata: Metadata = {
  ...base,
  alternates: { canonical: SUBDOMAIN_URL },
  openGraph: { ...base.openGraph, url: SUBDOMAIN_URL },
  // Ads traffic only, as with the other /lp pages.
  robots: { index: false, follow: true },
};

export default function Page() {
  return <DistributorsPage />;
}
