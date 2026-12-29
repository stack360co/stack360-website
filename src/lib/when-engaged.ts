import { landingPath } from '@/constants/subdomains';

/** The first signs that someone is using the page, as opposed to a page-speed test loading it. */
const ENGAGE_EVENTS = ['pointerdown', 'pointermove', 'keydown', 'touchstart', 'wheel', 'scroll'];

/**
 * Runs `run` once, at whichever comes first:
 * - the visitor's first tap, scroll, key press or mouse move, just after that interaction's next
 *   paint, so the work never slows the response to the tap (INP);
 * - `fallbackMs` after the page starts, once the browser is idle (null: wait for the visitor).
 * The same timing as Tag Manager on the ads landing pages (GTM_HEAD_SNIPPET in lib/analytics), so
 * work that waits for it never competes with the page's first load on a phone.
 * Returns a function that cancels it.
 */
export function whenEngagedOrIdle(run: () => void, fallbackMs: number | null = 4000): () => void {
  let done = false;
  let idleId: number | undefined;
  const fire = () => {
    if (done) {
      return;
    }
    done = true;
    stop();
    run();
  };
  const onEngage = (event: Event) => {
    if (event.type === 'pointermove' && (event as PointerEvent).pointerType !== 'mouse') {
      return;
    }
    stop();
    window.requestAnimationFrame(() => window.setTimeout(fire, 0));
  };
  const stop = () => {
    for (const type of ENGAGE_EVENTS) {
      window.removeEventListener(type, onEngage, true);
    }
    window.clearTimeout(timer);
    if (idleId !== undefined) {
      window.cancelIdleCallback?.(idleId);
    }
  };
  for (const type of ENGAGE_EVENTS) {
    window.addEventListener(type, onEngage, { capture: true, passive: true });
  }
  const timer =
    fallbackMs === null
      ? undefined
      : window.setTimeout(() => {
          if (window.requestIdleCallback) {
            idleId = window.requestIdleCallback(fire, { timeout: 2000 });
          } else {
            fire();
          }
        }, fallbackMs);
  return () => {
    done = true;
    stop();
  };
}

/** Runs `run` once the page's own files are in (the window's load event) and the browser is idle. */
export function whenLoadedAndIdle(run: () => void): () => void {
  let cancelIdle: (() => void) | undefined;
  const onLoad = () => {
    cancelIdle = whenIdle(run);
  };
  if (document.readyState === 'complete') {
    onLoad();
  } else {
    window.addEventListener('load', onLoad, { once: true });
  }
  return () => {
    window.removeEventListener('load', onLoad);
    cancelIdle?.();
  };
}

/** Runs `run` once the browser is idle after hydration, or within `timeoutMs`. */
export function whenIdle(run: () => void, timeoutMs = 2000): () => void {
  if (window.requestIdleCallback) {
    const id = window.requestIdleCallback(run, { timeout: timeoutMs });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(run, 1);
  return () => window.clearTimeout(id);
}

/**
 * For work that can wait until the page has loaded: on the ads landing pages (/lp), the same moment
 * as Tag Manager (whenEngagedOrIdle); elsewhere, once the browser is idle after hydration.
 */
export function afterPageLoad(run: () => void): () => void {
  return landingPath().startsWith('/lp/') ? whenEngagedOrIdle(run) : whenIdle(run);
}
