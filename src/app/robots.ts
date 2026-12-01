import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/constants/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // /downloads: free resources sent by email (the MTD kit). Amplify serves /public from its
        // CDN without next.config's headers, so the noindex header alone isn't enough.
        disallow: ['/api/', '/downloads/'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
