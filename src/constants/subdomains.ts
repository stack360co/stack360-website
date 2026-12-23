/**
 * Niche landing pages served on their own subdomain (Meta restart plan, Dec 2026). The subdomain's
 * home page shows the /lp page; next.config.ts does the rewrite, and every other page address on
 * the subdomain redirects to the same page on stack360.co, so the subdomain never becomes a second
 * copy of the site.
 *
 * Code that labels a visit by its path (lead "Sent from", Calendly's source tag, when tags load)
 * uses landingPath() so a subdomain visit reads as its /lp page, not as the site's home page.
 *
 * Each host also needs DNS in Cloudflare and the subdomain added to the Amplify app's domain.
 */
export const LANDING_SUBDOMAINS = [
  { host: 'distributors.stack360.co', path: '/lp/distributors' },
] as const;

/** The /lp page a subdomain's home page shows, or undefined for any other host. */
export function landingPathForHost(host: string): string | undefined {
  return LANDING_SUBDOMAINS.find((entry) => entry.host === host)?.path;
}

/** This page's path, with a landing subdomain's home page read as its /lp page. Browser only. */
export function landingPath(): string {
  const { hostname, pathname } = window.location;
  return (pathname === '/' && landingPathForHost(hostname)) || pathname;
}
