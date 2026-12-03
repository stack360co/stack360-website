'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  CONSENT_REOPEN_EVENT,
  type ConsentChoice,
  needsConsentBanner,
  readConsent,
  saveConsent,
} from '@/lib/analytics';
import { whenEngagedOrIdle, whenIdle } from '@/lib/when-engaged';

/** Withdrawing consent has to be as easy as giving it, so this lives in the footer. */
export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(CONSENT_REOPEN_EVENT))}
      className={className}
    >
      Cookie settings
    </button>
  );
}

export default function ConsentBanner() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const reopen = () => setOpen(true);
    window.addEventListener(CONSENT_REOPEN_EVENT, reopen);
    // The stored choice and the time zone are only known in the browser. Reading the time zone
    // (Intl.DateTimeFormat) is slow the first time: about 230 ms of a phone's hydration in a
    // throttled trace of /lp/accounting-automation. So it waits until the page has loaded: on the
    // ads landing pages, for the same moment as Tag Manager (nothing that needs consent runs
    // before then); elsewhere, until the browser is idle.
    let cancel: (() => void) | undefined;
    if (readConsent() === null) {
      // Read the choice again: the visitor may have opened Cookie settings and answered already.
      const check = () => {
        if (readConsent() === null && needsConsentBanner()) {
          setOpen(true);
        }
      };
      cancel = window.location.pathname.startsWith('/lp/')
        ? whenEngagedOrIdle(check)
        : whenIdle(check);
    }
    return () => {
      cancel?.();
      window.removeEventListener(CONSENT_REOPEN_EVENT, reopen);
    };
  }, []);

  if (!open) {
    return null;
  }

  const choose = (choice: ConsentChoice) => {
    saveConsent(choice);
    setOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookie-banner-title"
      className="fixed inset-x-0 bottom-0 z-70 p-sm sm:p-md"
    >
      <div className="site-container flex flex-col gap-md rounded-md border border-neutral-200 bg-neutral-50 p-lg shadow-lg sm:flex-row sm:items-center sm:justify-between sm:gap-xl">
        <div className="space-y-xs">
          <p id="cookie-banner-title" className="text-sm font-bold text-neutral-900">
            Cookies on stack360.co
          </p>
          <p className="text-pretty text-sm leading-relaxed text-neutral-600">
            We&apos;d like to use Google Analytics and Microsoft Clarity cookies to understand how
            people find and use this site, and Google advertising cookies to measure and show our
            ads. You can change your choice any time from Cookie settings in the footer.{' '}
            <Link href="/privacy#cookies" className="font-bold text-primary underline">
              Privacy policy
            </Link>
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-sm">
          <button
            type="button"
            onClick={() => choose('denied')}
            className="inline-flex min-h-11 flex-1 items-center justify-center whitespace-nowrap rounded-sm border border-neutral-300 bg-neutral-50 px-md text-sm font-bold text-neutral-800 transition-colors hover:border-neutral-500 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:flex-none"
          >
            Reject
          </button>
          <button
            type="button"
            onClick={() => choose('analytics')}
            className="inline-flex min-h-11 flex-1 items-center justify-center whitespace-nowrap rounded-sm border border-neutral-300 bg-neutral-50 px-md text-sm font-bold text-neutral-800 transition-colors hover:border-neutral-500 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:flex-none"
          >
            Analytics only
          </button>
          <button
            type="button"
            onClick={() => choose('all')}
            className="inline-flex min-h-11 basis-full items-center justify-center whitespace-nowrap rounded-sm bg-primary px-md text-sm font-bold text-neutral-50 shadow-md transition-colors hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:basis-auto"
          >
            Accept all
          </button>
        </div>
      </div>
    </div>
  );
}
