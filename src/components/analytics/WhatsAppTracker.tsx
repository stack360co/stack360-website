'use client';

import { useEffect } from 'react';
import { pushEvent } from '@/lib/analytics';
import { leadContext, visitSource } from '@/lib/lead-context';

/** A prefilled message's closing "(from /page)", before any source has been added. */
const FROM_PAGE = /\(from ([^),]+)\)$/;

/**
 * Every WhatsApp tap on the site (the footer, /contact, the assistant, /lp, /kit), from one
 * listener in the root layout. Each tap is pushed as `whatsapp_click` (Tag Manager, and Contact on
 * the Meta pixel) with the page and, from the ads, the keyword, campaign and click ID. A tap is a
 * click, not a confirmed lead, so it isn't sent as generate_lead.
 *
 * A link whose message ends "(from /page)" also gets the visitor's source added inside the
 * brackets, e.g. "(from /lp/accounting-automation, facebook)", so whoever answers can tell a Meta
 * chat from a Google one. "(from /" stays first, because the WhatsApp chat's lead flagging
 * matches it.
 */
export default function WhatsAppTracker() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('a[href^="https://wa.me/"]');
      if (!(link instanceof HTMLAnchorElement)) {
        return;
      }
      addSource(link);
      const context = leadContext();
      const params: Record<string, string> = { page: context.page ?? window.location.pathname };
      if (context.utmTerm) {
        params.keyword = context.utmTerm;
      }
      if (context.utmCampaign) {
        params.campaign = context.utmCampaign;
      }
      if (context.gclid) {
        params.gclid = context.gclid;
      }
      if (context.adConsent) {
        params.ad_consent = context.adConsent;
      }
      pushEvent('whatsapp_click', params);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  return null;
}

/** Runs before the browser follows the link, so the chat opens with the source in the message. */
function addSource(link: HTMLAnchorElement) {
  const source = visitSource();
  if (!source) {
    return;
  }
  const [base, query = ''] = link.href.split('?');
  const text = new URLSearchParams(query).get('text');
  if (!text || !FROM_PAGE.test(text)) {
    return;
  }
  // encodeURIComponent, not URLSearchParams, so spaces stay %20: WhatsApp shows a "+" literally.
  link.href = `${base}?text=${encodeURIComponent(text.replace(FROM_PAGE, `(from $1, ${source})`))}`;
}
