'use client';

import { CalendarClock } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { SITE_EMAIL, SITE_EMAIL_HREF } from '@/constants/site';
import {
  CALENDLY_ENABLED,
  calendlyBookingUrl,
  listenForCalendlyBookings,
  loadCalendlyWidget,
} from '@/lib/calendly';

/** Calendly sizes its inline calendar to the box it is given, so the box sets its height. */
const HEIGHT_CLASS = 'h-[700px]';

/** Hides Calendly's own header, which repeats what the page already says, and uses our orange. */
const INLINE_OPTIONS = {
  hide_event_type_details: '1',
  hide_landing_page_details: '1',
  primary_color: 'e77725',
};

/** The first signs that someone is using the page, as opposed to a page-speed test loading it. */
const ENGAGE_EVENTS = ['pointerdown', 'pointermove', 'keydown', 'touchstart', 'wheel', 'scroll'];

/**
 * The booking calendar, embedded in the page so visitors book without leaving it. Calendly's frame
 * brings about 4.5 MB of its own scripts (Stripe, reCAPTCHA, its analytics), so it loads on the
 * visitor's first tap, scroll, key press or mouse move once the box is near the screen, or when they
 * press "Show available times". Until then the page stays light on a phone.
 * Calendly keeps its own cookie notice inside the calendar, which covers its cookies.
 *
 * `otherWay` names the page's other way to get in touch, for when the calendar can't load (e.g.
 * "send the form"). Without one, the fallback is our email address.
 *
 * `autoStart` loads the calendar as soon as it appears, for pages that show it only after the
 * visitor has sent a form. `prefill` fills in Calendly's name and email fields from that form.
 */
export default function CalendlyInline({
  otherWay = '',
  autoStart = false,
  prefill,
}: {
  otherWay?: string;
  autoStart?: boolean;
  prefill?: { name?: string; email?: string };
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const startRef = useRef<(() => void) | null>(null);
  const [state, setState] = useState<'waiting' | 'loading' | 'ready' | 'failed'>('waiting');
  const [fallbackUrl, setFallbackUrl] = useState<string | null>(null);

  // One booking listener for the page: this is the only Calendly on it.
  useEffect(() => (CALENDLY_ENABLED ? listenForCalendlyBookings() : undefined), []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: autoStart and prefill are read once, when the calendar first appears; a later change must not reload the frame.
  useEffect(() => {
    const box = boxRef.current;
    if (!CALENDLY_ENABLED || !box) {
      return;
    }
    // The visitor's name and email go to Calendly through its prefill option, never into a link
    // on the page, where analytics could record them.
    const url = calendlyBookingUrl(INLINE_OPTIONS);
    const prefillFields = {
      ...(prefill?.name ? { name: prefill.name } : {}),
      ...(prefill?.email ? { email: prefill.email } : {}),
    };
    setFallbackUrl(url);

    let cancelled = false;
    let started = false;
    let readyTimer: number | undefined;
    const onCalendarShown = (event: MessageEvent) => {
      if (
        event.origin === 'https://calendly.com' &&
        event.data?.event === 'calendly.event_type_viewed'
      ) {
        window.clearTimeout(readyTimer);
        window.removeEventListener('message', onCalendarShown);
        setState('ready');
      }
    };
    let engaged = false;
    let near = false;
    const stopListening = () => {
      for (const type of ENGAGE_EVENTS) {
        window.removeEventListener(type, onEngage, true);
      }
    };
    const start = () => {
      if (started) {
        return;
      }
      started = true;
      observer.disconnect();
      stopListening();
      setState('loading');
      loadCalendlyWidget()
        .then((calendly) => {
          if (cancelled) {
            return;
          }
          box.replaceChildren();
          calendly.initInlineWidget({
            url,
            parentElement: box,
            ...(Object.keys(prefillFields).length ? { prefill: prefillFields } : {}),
          });
          // The frame is blank white until Calendly draws its times, so the placeholder stays on top
          // until Calendly says the calendar is showing (or 10 seconds pass).
          window.addEventListener('message', onCalendarShown);
          readyTimer = window.setTimeout(() => setState('ready'), 10_000);
        })
        .catch(() => {
          if (!cancelled) {
            setState('failed');
          }
        });
    };

    startRef.current = start;

    // Showing and within 400px of the screen. Checked directly too, because some in-app browsers
    // report intersections late.
    const nearScreen = () =>
      box.offsetParent !== null && box.getBoundingClientRect().top < window.innerHeight + 400;

    function onEngage(event: Event) {
      if (event.type === 'pointermove' && (event as PointerEvent).pointerType !== 'mouse') {
        return;
      }
      engaged = true;
      stopListening();
      // After the interaction's next paint, so measuring the box and starting the load never slow
      // the response to the first tap (INP).
      window.requestAnimationFrame(() => {
        window.setTimeout(() => {
          if (!cancelled && (near || nearScreen())) {
            start();
          }
        }, 0);
      });
    }
    for (const type of ENGAGE_EVENTS) {
      window.addEventListener(type, onEngage, { capture: true, passive: true });
    }

    // A box hidden with display:none (the form tab on phones) never intersects, so the calendar
    // only loads once someone can see it.
    const observer = new IntersectionObserver(
      (entries) => {
        near = entries.some((entry) => entry.isIntersecting);
        if (near && engaged) {
          start();
        }
      },
      { rootMargin: '400px 0px' }
    );
    observer.observe(box);
    if (autoStart) {
      start();
    }
    return () => {
      cancelled = true;
      startRef.current = null;
      window.clearTimeout(readyTimer);
      window.removeEventListener('message', onCalendarShown);
      observer.disconnect();
      stopListening();
    };
  }, []);

  if (!CALENDLY_ENABLED) {
    return (
      <div className="rounded-md border border-neutral-200 bg-neutral-50 p-lg text-sm text-neutral-700">
        Online booking isn’t available right now. Email{' '}
        <a href={SITE_EMAIL_HREF} className="font-semibold text-neutral-900 underline">
          {SITE_EMAIL}
        </a>
        {otherWay ? ` or ${otherWay}` : ''}, and we’ll set up a time.
      </div>
    );
  }

  return (
    <div>
      <div className={`relative ${HEIGHT_CLASS} overflow-hidden rounded-md bg-white`}>
        {state !== 'ready' ? (
          <div className="absolute inset-0 z-10 bg-white">
            <CalendarSketch pulse={state === 'loading'} />
            <div className="absolute inset-x-lg top-[8.5rem] mx-auto flex max-w-[20rem] flex-col items-center gap-md rounded-lg border border-neutral-200 bg-white p-lg text-center shadow-md">
              <CalendarClock className="h-7 w-7 text-primary-dark" aria-hidden />
              {state === 'waiting' ? (
                <>
                  <p className="text-sm text-neutral-700">
                    Pick a time for your free 20-minute call.
                  </p>
                  <button
                    type="button"
                    onClick={() => startRef.current?.()}
                    className="inline-flex min-h-11 items-center justify-center gap-xs rounded-sm bg-primary px-lg py-sm text-sm font-bold text-neutral-950 shadow-md transition-colors hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-950"
                  >
                    Show available times
                  </button>
                </>
              ) : state === 'failed' ? (
                <p className="text-sm text-neutral-700">
                  The calendar didn’t load here.{' '}
                  {fallbackUrl ? (
                    <>
                      <a
                        href={fallbackUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-neutral-900 underline"
                      >
                        Open it in a new tab
                      </a>{' '}
                      or{' '}
                    </>
                  ) : null}
                  {otherWay || (
                    <>
                      email{' '}
                      <a
                        href={SITE_EMAIL_HREF}
                        className="font-semibold text-neutral-900 underline"
                      >
                        {SITE_EMAIL}
                      </a>
                    </>
                  )}
                  .
                </p>
              ) : (
                <p className="text-sm text-neutral-600">Loading available times…</p>
              )}
            </div>
          </div>
        ) : null}
        {/* Calendly puts its iframe in here. React renders nothing inside it. Masked from session
            recordings: with a prefill, Calendly's iframe address carries the name and email. */}
        <div ref={boxRef} data-clarity-mask="true" className="relative h-full w-full" />
      </div>
      <p className="sr-only" aria-live="polite">
        {state === 'ready' ? 'The calendar has loaded.' : ''}
      </p>
      {fallbackUrl && (state === 'loading' || state === 'ready') ? (
        <p className="mt-sm pb-sm text-center text-xs text-neutral-600">
          Calendar not working?{' '}
          <a
            href={fallbackUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-neutral-700 underline hover:text-neutral-950"
          >
            Open it in a new tab
          </a>
        </p>
      ) : null}
    </div>
  );
}

const SKETCH_HEAD = Array.from({ length: 7 }, (_, i) => `head-${i}`);
const SKETCH_DAYS = Array.from({ length: 35 }, (_, i) => `day-${i}`);

/**
 * The calendar's outline (a month of days), drawn while it waits and loads, so the box reads as a
 * calendar instead of an empty space. It shows no times: Calendly's own frame does that.
 */
function CalendarSketch({ pulse }: { pulse: boolean }) {
  return (
    <div
      aria-hidden
      className={`mx-auto max-w-[24rem] px-lg pt-xl ${pulse ? 'animate-pulse motion-reduce:animate-none' : ''}`}
    >
      <div className="mx-auto h-4 w-40 rounded-sm bg-neutral-200" />
      <div className="mt-lg grid grid-cols-7 gap-sm">
        {SKETCH_HEAD.map((id) => (
          <div key={id} className="mx-auto h-2.5 w-5 rounded-sm bg-neutral-200" />
        ))}
        {SKETCH_DAYS.map((id) => (
          <div
            key={id}
            className="mx-auto aspect-square w-full max-w-10 rounded-full bg-neutral-100"
          />
        ))}
      </div>
      <div className="mt-xl space-y-sm">
        <div className="h-11 rounded-sm bg-neutral-100" />
        <div className="h-11 rounded-sm bg-neutral-100" />
      </div>
    </div>
  );
}
