/**
 * Meta (Facebook and Instagram) pixel: the "Stack360" dataset in Events Manager.
 *
 * It follows the same rule as Google's ad signals (lib/analytics): in the EEA, the UK and
 * Switzerland it loads only after "Accept all"; elsewhere it loads unless the visitor turned
 * advertising off in Cookie settings. lib/analytics decides that and calls in here. The pixel
 * records page views (it follows client-side navigation itself), the site's lead events and a
 * picked calendar time, so Meta can measure the ads and build audiences of visitors. Nothing here
 * sends names or emails.
 */

type Fbq = {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[];
  push: Fbq;
  loaded: boolean;
  version: string;
};

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID ?? '1491616032915955';

let loaded = false;

/** Meta's standard loader, run once: the queue stub, init, the first PageView, then fbevents.js. */
function load() {
  if (!window.fbq) {
    const fbq = function (this: unknown) {
      // biome-ignore lint/complexity/noArguments: Meta's queue expects the arguments object
      fbq.callMethod ? fbq.callMethod.apply(fbq, [...arguments]) : fbq.queue.push(arguments);
    } as unknown as Fbq;
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = '2.0';
    fbq.queue = [];
    window.fbq = fbq;
    window._fbq ??= fbq;
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(script);
  }
  window.fbq('init', META_PIXEL_ID);
  window.fbq('track', 'PageView');
}

/** Starts the pixel when ad cookies are allowed, and stops it sending when they're withdrawn. */
export function setMetaPixelConsent(granted: boolean) {
  if (!META_PIXEL_ID) {
    return;
  }
  if (!loaded) {
    if (granted) {
      loaded = true;
      load();
    }
    return;
  }
  window.fbq?.('consent', granted ? 'grant' : 'revoke');
}

/** Sends a standard event, only once the pixel has been started with consent. */
export function trackMetaEvent(event: string, params: Record<string, string>) {
  if (loaded) {
    window.fbq?.('track', event, params);
  }
}

/** Sends a custom (non-standard) event, under the same rule. */
export function trackMetaCustomEvent(event: string) {
  if (loaded) {
    window.fbq?.('trackCustom', event);
  }
}
