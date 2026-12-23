import type { NextConfig } from 'next';
import { LANDING_SUBDOMAINS } from './src/constants/subdomains';

/**
 * Hosts that serve this app. Amplify passes the visitor's host in `host` (checked on the live site,
 * 23 Dec 2026). `x-forwarded-host` is matched as a fallback only when `host` is none of these: a
 * visitor can send any `x-forwarded-host`, and trusting it on stack360.co would let one request
 * make the CDN cache a redirect or a landing page under a main-site address.
 */
const OWN_HOSTS = [
  'stack360.co',
  'www.stack360.co',
  'main.dh71mgyv937gh.amplifyapp.com',
  ...LANDING_SUBDOMAINS.map(({ host }) => host),
];
const HOST_HEADERS = ['host', 'x-forwarded-host'] as const;
const hostMatch = (host: string, headerName: (typeof HOST_HEADERS)[number]) =>
  headerName === 'host'
    ? { has: [{ type: 'host' as const, value: host }] }
    : {
        has: [{ type: 'header' as const, key: headerName, value: host }],
        missing: OWN_HOSTS.map((value) => ({ type: 'host' as const, value })),
      };

const nextConfig: NextConfig = {
  // Existing configuration options
  reactCompiler: true,
  poweredByHeader: false,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'flagcdn.com' },
      { protocol: 'https', hostname: 'randomuser.me' },
    ],
  },
  async headers() {
    return [
      // Niche landing subdomains stay out of search, whatever the page: ads traffic only. The
      // pages also carry a noindex meta tag, and none of them is in the sitemap.
      ...LANDING_SUBDOMAINS.flatMap(({ host }) =>
        HOST_HEADERS.map((headerName) => ({
          source: '/:path*',
          ...hostMatch(host, headerName),
          headers: [{ key: 'X-Robots-Tag', value: 'noindex' }],
        }))
      ),
      {
        // Free downloads (the MTD kit): emailed links, kept out of search. Versioned file names.
        // Amplify serves /public from its CDN without these headers; robots.txt also disallows it.
        source: '/downloads/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        // Brand logos rarely change; rename the file if one ever does.
        source: '/brand-icons/:file*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000' }],
      },
    ];
  },
  async rewrites() {
    return {
      // A niche subdomain's home page shows its /lp page (src/constants/subdomains.ts). Before
      // the filesystem, or the site's own home page would win.
      beforeFiles: LANDING_SUBDOMAINS.flatMap(({ host, path }) =>
        HOST_HEADERS.map((headerName) => ({
          source: '/',
          ...hostMatch(host, headerName),
          destination: path,
        }))
      ),
      afterFiles: [],
      fallback: [],
    };
  },
  async redirects() {
    return [
      // Any other page address on a niche subdomain goes to the same page on stack360.co, so the
      // subdomain is one landing page, not a second copy of the site. Left alone: its home page,
      // the form API (/api), Next's own files (/_next) and files with an extension (logo, robots).
      ...LANDING_SUBDOMAINS.flatMap(({ host }) =>
        HOST_HEADERS.map((headerName) => ({
          source: '/:path((?!api/|_next/)[^.]+)',
          ...hostMatch(host, headerName),
          destination: 'https://stack360.co/:path',
          permanent: false,
        }))
      ),
      // Hosts that serve a duplicate copy of the site go to the real domain: www, and AWS
      // Amplify's own address. Amplify's console redirect rules didn't survive redeploys, so the
      // redirects live here. See OWN_HOSTS for how the host is read.
      ...['www.stack360.co', 'main.dh71mgyv937gh.amplifyapp.com'].flatMap((duplicateHost) =>
        HOST_HEADERS.map((headerName) => ({
          source: '/:path*',
          ...hostMatch(duplicateHost, headerName),
          destination: 'https://stack360.co/:path*',
          permanent: true,
        }))
      ),
      // The old ads landing pages and the MTD kit page were removed (Waris, 23 Dec 2026: niche
      // landing pages live on subdomains now). Links in old emails, videos, ads and WhatsApp
      // land on the main-site page closest to each one; the query string (UTM tags) carries over.
      ...[
        {
          from: ['accounting-automation', 'ai-for-accountants'],
          to: '/who-we-help/accounting-firms',
        },
        { from: ['automation', 'n8n'], to: '/what-we-build/automation' },
        { from: ['ai-automation', 'ai-agents', 'ai-chatbots'], to: '/what-we-build/ai-solutions' },
        { from: ['online-presence'], to: '/what-we-build/digital-marketing' },
      ].flatMap(({ from, to }) =>
        from.map((slug) => ({ source: `/lp/${slug}`, destination: to, permanent: true }))
      ),
      { source: '/kit', destination: '/who-we-help/accounting-firms', permanent: true },
      { source: '/lp', destination: '/', permanent: true },
      // Old URLs still collect impressions in Search Console; send each one to the
      // page that matches its intent rather than the home page.
      {
        source: '/about-us',
        destination: '/who-we-are',
        permanent: true,
      },
      // Careers is hidden for now (Waris, 24 Nov 2026: "Hide careers too"); job-site links land on
      // the Work With Us hub. The page's code stays in the repo to bring it back.
      {
        source: '/work-with-us/careers/:path*',
        destination: '/work-with-us',
        permanent: true,
      },
      // The office page came off the site with the other Lahore mentions (Waris, 24 Nov 2026).
      {
        source: '/who-we-are/lahore',
        destination: '/who-we-are',
        permanent: true,
      },
      {
        source: '/services',
        destination: '/what-we-build',
        permanent: true,
      },
      {
        source: '/hire-talent',
        destination: '/work-with-us/hire',
        permanent: true,
      },
      {
        source: '/case-studies',
        destination: '/our-work/case-studies',
        permanent: true,
      },
      {
        source: '/contact-us',
        destination: '/contact',
        permanent: true,
      },
      {
        source: '/our-work/news',
        destination: '/blog',
        permanent: true,
      },
      {
        source: '/our-work/learning-sessions',
        destination: '/blog',
        permanent: true,
      },
      // The blog moved from /our-work/blog; Search Console still finds the old addresses (404s).
      {
        source: '/our-work/blog',
        destination: '/blog',
        permanent: true,
      },
      {
        source: '/our-work/blog/:slug',
        destination: '/blog/:slug',
        permanent: true,
      },

      // Services
      {
        source: '/services/web-development',
        destination: '/what-we-build/web-apps',
        permanent: true,
      },
      // Old root-level service URLs that still have backlinks (found in Ahrefs, 2026-10-13).
      {
        source: '/web-development',
        destination: '/what-we-build/web-apps',
        permanent: true,
      },
      {
        source: '/qa-testing',
        destination: '/what-we-build/qa-testing',
        permanent: true,
      },
      {
        source: '/services/mobile-development',
        destination: '/what-we-build/mobile-apps',
        permanent: true,
      },
      {
        source: '/services/devops',
        destination: '/what-we-build/devops',
        permanent: true,
      },
      {
        source: '/services/graphic-designing',
        destination: '/what-we-build',
        permanent: true,
      },
      {
        source: '/services/ui-ux',
        destination: '/what-we-build',
        permanent: true,
      },
      {
        source: '/services/quality-assurance',
        destination: '/what-we-build/qa-testing',
        permanent: true,
      },
      {
        source: '/services/digital-marketing',
        destination: '/what-we-build/digital-marketing',
        permanent: true,
      },
      {
        source: '/services/data-science',
        destination: '/what-we-build/ai-solutions',
        permanent: true,
      },

      // Hire Talent: technologies with their own page go there, the rest to the hire page
      {
        source: '/hire-talent/react-developer',
        destination: '/work-with-us/hire/react-developers',
        permanent: true,
      },
      {
        source: '/hire-talent/angular-developer',
        destination: '/work-with-us/hire/angular-developers',
        permanent: true,
      },
      {
        source: '/hire-talent/vue-developer',
        destination: '/work-with-us/hire/vue-developers',
        permanent: true,
      },
      {
        source: '/hire-talent/next-developer',
        destination: '/work-with-us/hire/react-developers',
        permanent: true,
      },
      {
        source: '/hire-talent/ror-developer',
        destination: '/work-with-us/hire/ruby-on-rails-developers',
        permanent: true,
      },
      {
        source: '/hire-talent/python-developer',
        destination: '/work-with-us/hire/python-developers',
        permanent: true,
      },
      {
        source: '/hire-talent/dotnet-developer',
        destination: '/work-with-us/hire/dotnet-developers',
        permanent: true,
      },
      {
        source: '/hire-talent/django-developer',
        destination: '/work-with-us/hire/python-developers',
        permanent: true,
      },
      {
        source: '/hire-talent/node-developer',
        destination: '/work-with-us/hire/nodejs-developers',
        permanent: true,
      },
      {
        source: '/hire-talent/nest-developer',
        destination: '/work-with-us/hire/nodejs-developers',
        permanent: true,
      },
      {
        source: '/hire-talent/blockchain-developer',
        destination: '/work-with-us/hire',
        permanent: true,
      },
      {
        source: '/hire-talent/react-native-developer',
        destination: '/work-with-us/hire/react-native-developers',
        permanent: true,
      },
      {
        source: '/hire-talent/flutter-developer',
        destination: '/work-with-us/hire/flutter-developers',
        permanent: true,
      },
      {
        source: '/hire-talent/xamarin-developer',
        destination: '/work-with-us/hire/dotnet-developers',
        permanent: true,
      },
      {
        source: '/hire-talent/swift-developer',
        destination: '/work-with-us/hire/swift-developers',
        permanent: true,
      },
      {
        source: '/hire-talent/ruby-on-rails-developer',
        destination: '/work-with-us/hire/ruby-on-rails-developers',
        permanent: true,
      },
      // Any other old hire-talent variant lands on the hire hub rather than a 404.
      {
        source: '/hire-talent/:path+',
        destination: '/work-with-us/hire',
        permanent: true,
      },

      // Old portfolio address for a project that now has a case study
      {
        source: '/portfolio/autobuffy',
        destination: '/our-work/case-studies/autobuffy',
        permanent: true,
      },
      {
        source: '/portfolio/:path*',
        destination: '/our-work/featured-projects',
        permanent: true,
      },
      {
        source: '/portfolio-category/:path*',
        destination: '/our-work/featured-projects',
        permanent: true,
      },

      // Old WordPress pages still crawled by Ahrefs (2026-10-13). Theme internals stay 404.
      { source: '/our-team', destination: '/who-we-are/culture', permanent: true },
      { source: '/home-new', destination: '/', permanent: true },
      { source: '/SEO', destination: '/what-we-build/digital-marketing', permanent: true },
      { source: '/seo', destination: '/what-we-build/digital-marketing', permanent: true },
      { source: '/tag/:path*', destination: '/blog', permanent: true },
      { source: '/category/:path*', destination: '/blog', permanent: true },
      { source: '/author/:path*', destination: '/blog', permanent: true },

      // Case Studies: each old address goes to the same study's new page
      {
        source: '/case-studies/truck4-case-study',
        destination: '/our-work/case-studies/truck-4',
        permanent: true,
      },
      {
        source: '/case-studies/autobuffy-case-study',
        destination: '/our-work/case-studies/autobuffy',
        permanent: true,
      },
      {
        source: '/case-studies/coach-case-study',
        destination: '/our-work/case-studies/coach-catalyst',
        permanent: true,
      },
      {
        source: '/case-studies/atc-case-study',
        destination: '/our-work/case-studies/atc',
        permanent: true,
      },
      {
        source: '/case-studies/cercle-case-study',
        destination: '/our-work/case-studies/cercle',
        permanent: true,
      },
      {
        source: '/case-studies/buffyhub-case-study',
        destination: '/our-work/case-studies/buffyhub',
        permanent: true,
      },
      {
        source: '/case-studies/klingit-case-study',
        destination: '/our-work/case-studies/klingit',
        permanent: true,
      },
      {
        source: '/case-studies/nextflag-case-study',
        destination: '/our-work/case-studies/nextflag',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
