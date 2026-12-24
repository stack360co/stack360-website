import Link from 'next/link';
import { CookieSettingsButton } from '@/components/analytics/ConsentBanner';
import {
  SITE_EMAIL,
  SITE_EMAIL_HREF,
  SITE_NAME,
  UK_COMPANY_NAME,
  UK_COMPANY_NUMBER,
  UK_OFFICE_ADDRESS,
} from '@/constants/site';

/**
 * The footer of the pages in the (lp) shell: the ads landing pages and /kit. The company details
 * UK law asks for, and the legal links, with no site navigation.
 *
 * `linkBase` makes the legal links absolute (e.g. https://stack360.co) for a page that is also
 * served on a niche subdomain, so they open the main site directly.
 *
 * `registration={false}` leaves out the UK company's registration line, for the US campaigns: their
 * footer is only the copyright, the email and the legal links (Waris, 24 Dec 2026).
 */
export default function LpFooter({
  linkBase = '',
  registration = true,
}: {
  linkBase?: string;
  registration?: boolean;
} = {}) {
  const year = new Date().getFullYear();
  return (
    <footer className="site-section relative z-10 border-t-2 border-primary bg-neutral-50">
      <div className="site-container flex flex-col gap-md py-xl sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-xs text-center sm:text-left">
          <p className="text-sm text-neutral-600">
            © {year} {SITE_NAME} ·{' '}
            <a href={SITE_EMAIL_HREF} className="text-neutral-700 hover:text-primary">
              {SITE_EMAIL}
            </a>
          </p>
          {/* UK law asks the UK company's website to show these details. */}
          {registration && (
            <p className="text-xs text-neutral-600">
              {UK_COMPANY_NAME} is registered in England and Wales, company number{' '}
              {UK_COMPANY_NUMBER}. Registered office: {UK_OFFICE_ADDRESS}.
            </p>
          )}
        </div>
        <nav
          aria-label="Legal"
          className="flex shrink-0 flex-wrap items-center justify-center gap-x-lg gap-y-xs whitespace-nowrap text-sm text-neutral-600"
        >
          <Link href={`${linkBase}/privacy`} className="transition-colors hover:text-primary">
            Privacy
          </Link>
          <Link href={`${linkBase}/terms`} className="transition-colors hover:text-primary">
            Terms
          </Link>
          <CookieSettingsButton className="cursor-pointer transition-colors hover:text-primary" />
        </nav>
      </div>
    </footer>
  );
}
