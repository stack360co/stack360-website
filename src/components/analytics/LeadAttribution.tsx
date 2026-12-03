'use client';

import { useEffect } from 'react';
import { rememberFirstVisit, storeFirstVisit } from '@/lib/lead-context';
import { afterPageLoad } from '@/lib/when-engaged';

/**
 * Notes where a visitor came from on their first page view, for the enquiry forms. Saving it for
 * later visits needs the consent check, which waits until the page has loaded.
 */
export default function LeadAttribution() {
  useEffect(() => {
    rememberFirstVisit();
    return afterPageLoad(storeFirstVisit);
  }, []);

  return null;
}
