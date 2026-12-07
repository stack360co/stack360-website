'use client';

import { useEffect } from 'react';
import { adCookiesAllowed } from '@/lib/analytics';
import { setMetaPixelConsent } from '@/lib/meta-pixel';
import { whenEngagedOrIdle } from '@/lib/when-engaged';

/**
 * Starts the Meta pixel, if advertising cookies are allowed, at the same moment Tag Manager loads
 * on the ads landing pages: the visitor's first interaction or about 4 seconds in, so fbevents.js
 * never competes with the page's first load on a phone. A later "Accept all" starts it from the
 * banner instead (saveConsent).
 */
export default function MetaPixel() {
  useEffect(
    () =>
      whenEngagedOrIdle(() => {
        if (adCookiesAllowed()) {
          setMetaPixelConsent(true);
        }
      }),
    []
  );
  return null;
}
