/**
 * Google Tag Manager with Consent Mode v2.
 *
 * GTM-KSZS2L2N holds the GA4 tag (G-5BZT5BBET2) and the lead events, so tags change in Tag
 * Manager, not here. The Meta pixel is loaded from code (lib/meta-pixel) under the same advertising
 * consent. Visitors in the EEA, the UK and Switzerland must opt in before analytics or
 * advertising cookies are set, so their consent starts denied (Google resolves the region from the
 * IP) and the banner lets them allow analytics only, or analytics and advertising. Everyone else
 * starts granted, ad signals included for Google Ads measurement and remarketing, and can opt out
 * from "Cookie settings" in the footer.
 */

import { LANDING_SUBDOMAINS } from '@/constants/subdomains';
import { setMetaPixelConsent, trackMetaCustomEvent, trackMetaEvent } from '@/lib/meta-pixel';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID ?? 'GTM-KSZS2L2N';

/** `analytics` allows Google Analytics and Clarity; `all` adds Google and Meta advertising cookies. */
export type ConsentChoice = 'all' | 'analytics' | 'denied';

/**
 * The choice is stored under a new key since advertising was added, so visitors who answered the
 * analytics-only banner are asked again. Their old answer still applies to analytics until then.
 */
const CONSENT_KEY = 'stack360_consent_v2';
const LEGACY_CONSENT_KEY = 'stack360_consent';
export const CONSENT_REOPEN_EVENT = 'stack360:consent-reopen';

const CONSENT_REGIONS = [
  'AT',
  'BE',
  'BG',
  'HR',
  'CY',
  'CZ',
  'DK',
  'EE',
  'FI',
  'FR',
  'DE',
  'GR',
  'HU',
  'IE',
  'IT',
  'LV',
  'LT',
  'LU',
  'MT',
  'NL',
  'PL',
  'PT',
  'RO',
  'SK',
  'SI',
  'ES',
  'SE',
  'IS',
  'LI',
  'NO',
  'GB',
  'CH',
];

/**
 * Runs inline in <head>: consent defaults first, then any stored choice, then the GTM loader, so
 * the container's first hit already carries the right consent state.
 *
 * On the ads landing pages (/lp/, and the niche subdomains that show them) Tag Manager and the tags it runs (Google tag, Clarity) were most
 * of the page's blocking time on a phone, so the container loads at whichever comes first:
 * - the visitor's first tap, scroll, key press or mouse move, just after that interaction's next
 *   paint, so it never slows the response to the first tap (INP);
 * - a tap or Enter on a WhatsApp link, straight away, to give the container the best chance of
 *   seeing that click before WhatsApp takes over the screen;
 * - about 4 seconds after the page starts, once the browser is idle, so visitors who never touch
 *   the page are still counted.
 * The script itself always loads async. Events pushed before then (generate_lead, whatsapp_click, a
 * consent choice) wait in dataLayer and are sent in order once it loads.
 */
export const GTM_HEAD_SNIPPET = `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = window.gtag || gtag;
gtag('consent', 'default', { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted' });
gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied', wait_for_update: 500, region: ${JSON.stringify(CONSENT_REGIONS)} });
try {
  var c = localStorage.getItem('${CONSENT_KEY}');
  var a = c === 'all' || c === 'analytics' ? 'granted' : c === 'denied' ? 'denied' : null;
  var d = c === 'all' ? 'granted' : c ? 'denied' : null;
  if (!c) {
    var old = localStorage.getItem('${LEGACY_CONSENT_KEY}');
    if (old === 'granted' || old === 'denied') { a = old; d = 'denied'; }
  }
  if (a) gtag('consent', 'update', { analytics_storage: a, ad_storage: d, ad_user_data: d, ad_personalization: d });
} catch (e) {}
(function(w,d,s,l,i){var done=false;function load(){if(done)return;done=true;
w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});
var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';
j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);}
if(w.location.pathname.indexOf('/lp/')!==0&&${JSON.stringify(LANDING_SUBDOMAINS.map(({ host }) => host))}.indexOf(w.location.hostname)<0){load();return;}
var ev=['pointerdown','pointermove','keydown','touchstart','wheel','scroll'];
function go(e){if(e.type==='pointermove'&&e.pointerType!=='mouse')return;
for(var k=0;k<ev.length;k++)w.removeEventListener(ev[k],go,true);
var t=e.target;if(t&&t.closest&&t.closest('a[href^="https://wa.me/"]')){load();return;}
w.requestAnimationFrame(function(){w.setTimeout(load,0);});}
for(var k=0;k<ev.length;k++)w.addEventListener(ev[k],go,{capture:true,passive:true});
w.setTimeout(function(){if(w.requestIdleCallback)w.requestIdleCallback(load,{timeout:2000});else load();},4000);
})(window,document,'script','dataLayer','${GTM_ID}');
`.trim();

export function readConsent(): ConsentChoice | null {
  try {
    const value = window.localStorage.getItem(CONSENT_KEY);
    return value === 'all' || value === 'analytics' || value === 'denied' ? value : null;
  } catch {
    return null;
  }
}

export function saveConsent(choice: ConsentChoice) {
  try {
    window.localStorage.setItem(CONSENT_KEY, choice);
  } catch {
    // Blocked storage still applies the choice to this page view.
  }
  const analytics = choice === 'denied' ? 'denied' : 'granted';
  const ads = choice === 'all' ? 'granted' : 'denied';
  window.gtag?.('consent', 'update', {
    analytics_storage: analytics,
    ad_storage: ads,
    ad_user_data: ads,
    ad_personalization: ads,
  });
  setMetaPixelConsent(choice === 'all');
  // GA4 picks the update up by itself, but Tag Manager only re-checks consent-gated tags such as
  // Clarity on a new event. Without this, Clarity waits for the next full page load.
  pushEvent('consent_update', { consent_choice: choice });
}

/**
 * Whether advertising cookies (Google ad signals, the Meta pixel) may be used: the stored choice
 * where there is one, otherwise on outside the consent regions and off inside them until the
 * visitor accepts. Matches the Consent Mode defaults in GTM_HEAD_SNIPPET.
 */
export function adCookiesAllowed(): boolean {
  const choice = readConsent();
  return choice ? choice === 'all' : !needsConsentBanner();
}

let consentRegion: boolean | undefined;

/**
 * The banner only shows where opt-in is required. The time zone stands in for the visitor's
 * country on the client and errs towards asking: any European zone counts, plus the Atlantic
 * islands of Spain and Portugal. Reading it (Intl.DateTimeFormat) takes about 200 ms on a
 * throttled phone the first time, so the answer is kept for the page view, and callers that run
 * on load wait for afterPageLoad (lib/when-engaged).
 */
export function needsConsentBanner(): boolean {
  consentRegion ??= readConsentRegion();
  return consentRegion;
}

function readConsentRegion(): boolean {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? '';
    return (
      zone.startsWith('Europe/') ||
      [
        'Atlantic/Canary',
        'Atlantic/Madeira',
        'Atlantic/Azores',
        'Atlantic/Reykjavik',
        'Atlantic/Faroe',
        'Africa/Ceuta',
      ].includes(zone)
    );
  } catch {
    return true;
  }
}

/**
 * Pushes an event for GTM; the container decides what, if anything, it becomes. The lead events
 * also go to the Meta pixel as its standard events, and a picked calendar time as a custom event,
 * when ad cookies are allowed.
 */
export function pushEvent(event: string, params: Record<string, string> = {}) {
  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push({ event, ...params });
  const metaEvent = metaEventFor(event, params);
  const metaCustomEvent = META_CUSTOM_EVENTS[event];
  if ((metaEvent || metaCustomEvent) && adCookiesAllowed()) {
    setMetaPixelConsent(true);
    if (metaEvent) {
      trackMetaEvent(metaEvent, { content_name: params.form_name ?? event });
    }
    if (metaCustomEvent) {
      trackMetaCustomEvent(metaCustomEvent);
    }
  }
}

/**
 * Picking a time in the calendar, one step before booking. Meta has no standard event for it, so
 * it's a custom event: a custom conversion built on it in Events Manager gives the ads more signal
 * than bookings alone (the calendar has 10 slots a week: Mon–Fri, 11am and 6pm ET). HQ, 24 Dec 2026.
 */
const META_CUSTOM_EVENTS: Record<string, string> = {
  calendar_time_selected: 'CalendarTimeSelected',
};

/** A booked call is Schedule, any form or kit request is Lead, a WhatsApp tap is Contact. */
function metaEventFor(event: string, params: Record<string, string>): string | null {
  if (event === 'generate_lead') {
    return params.form_name === 'calendly' ? 'Schedule' : 'Lead';
  }
  if (event === 'kit_download') {
    return 'Lead';
  }
  if (event === 'whatsapp_click') {
    return 'Contact';
  }
  return null;
}
