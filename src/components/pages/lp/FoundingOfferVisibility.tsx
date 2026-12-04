import { LP_SOCIAL_SOURCES } from '@/constants/component/lp-data';

/** Put on every element that shows the founding offer; globals.css hides them on social visits. */
export const FOUNDING_OFFER_ATTR = { 'data-founding-offer': '' } as const;

/** Where lib/lead-context.ts keeps the first visit (with its utm_source), when consent allows. */
const FIRST_VISIT_KEY = 'stack360_first_visit';

/**
 * Marks a visit from Facebook or Instagram with `<html data-visit="social">`, so the founding offer
 * is hidden for it (LP_SOCIAL_SOURCES). It looks at this address's utm_source, or else at the
 * stored first visit's, so someone who first came from a Meta ad and returns later doesn't see it
 * either.
 *
 * The /lp pages are static, so this runs in the browser. It's an inline script placed before the
 * first founding-offer element, which runs while the page is still being read, so the offer never
 * appears and then vanishes. Without JavaScript, or on any error, the offer shows as before.
 */
export default function FoundingOfferVisibility() {
  const script = `(function(){try{var s=new URLSearchParams(location.search).get('utm_source');if(!s){try{var f=JSON.parse(localStorage.getItem(${JSON.stringify(FIRST_VISIT_KEY)})||'null');s=f&&f.utmSource}catch(e){}}if(s&&${JSON.stringify(LP_SOCIAL_SOURCES)}.indexOf(String(s).toLowerCase())>-1){document.documentElement.setAttribute('data-visit','social')}}catch(e){}})();`;
  // biome-ignore lint/security/noDangerouslySetInnerHtml: fixed text built from constants above.
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
