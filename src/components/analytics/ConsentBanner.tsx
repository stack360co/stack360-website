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
import { afterPageLoad } from '@/lib/when-engaged';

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
    // (Intl.DateTimeFormat) is slow the first time: about 200 ms of a phone's hydration in a
    // throttled trace of /lp/accounting-automation. So it waits until the page has loaded: on the
    // ads landing pages, for the same moment as Tag Manager (nothing that needs consent runs
    // before then); elsewhere, until the browser is idle.
    let cancel: (() => void) | undefined;
    if (readConsent() === null) {
      // Read the choice again: the visitor may have opened Cookie settings and answered already.
      cancel = afterPageLoad(() => {
        if (readConsent() === null && needsConsentBanner()) {
          setOpen(true);
        }
      });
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

  // Phones (marketing's CRO review, 3 Dec 2026): the full banner covered 42% of a 375 px screen
  // and the page's main button. Under `sm` it is one short sentence that still names the tools and
  // what they're for, with the three choices in one row at the same size, so Reject is as easy as
  // Accept all. The choices and what they do are the same at every size.
  const button =
    'inline-flex min-h-11 flex-1 items-center justify-center whitespace-nowrap rounded-sm px-xs text-[13px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:flex-none sm:px-md sm:text-sm';
  const plain = `${button} border border-neutral-300 bg-neutral-50 text-neutral-800 hover:border-neutral-500 hover:text-neutral-900`;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookie-banner-title"
      className="fixed inset-x-0 bottom-0 z-70 p-xs sm:p-md"
    >
      <div className="site-container flex flex-col gap-sm rounded-md border border-neutral-200 bg-neutral-50 p-sm shadow-lg sm:flex-row sm:items-center sm:justify-between sm:gap-xl sm:p-lg">
        <div className="sm:space-y-xs">
          <p
            id="cookie-banner-title"
            className="hidden text-sm font-bold text-neutral-900 sm:block"
          >
            Cookies on stack360.co
          </p>
          <p className="text-pretty text-xs leading-snug text-neutral-600 sm:hidden">
            <span className="font-bold text-neutral-900">Cookies:</span> may we use Google
            Analytics, Microsoft Clarity, and Google and Meta ad cookies to see how the site is used
            and measure our ads? Change it any time in Cookie settings.{' '}
            <Link href="/privacy#cookies" className="font-bold text-primary underline">
              Privacy policy
            </Link>
          </p>
          <p className="hidden text-pretty text-sm leading-relaxed text-neutral-600 sm:block">
            We&apos;d like to use Google Analytics and Microsoft Clarity cookies to understand how
            people find and use this site, and Google and Meta (Facebook and Instagram) advertising
            cookies to measure and show our ads. You can change your choice any time from Cookie
            settings in the footer.{' '}
            <Link href="/privacy#cookies" className="font-bold text-primary underline">
              Privacy policy
            </Link>
          </p>
        </div>
        <div className="flex shrink-0 gap-xs sm:gap-sm">
          <button type="button" onClick={() => choose('denied')} className={plain}>
            Reject
          </button>
          <button type="button" onClick={() => choose('analytics')} className={plain}>
            Analytics only
          </button>
          <button
            type="button"
            onClick={() => choose('all')}
            className={`${button} bg-primary text-neutral-50 shadow-md hover:bg-primary-dark`}
          >
            Accept all
          </button>
        </div>
      </div>
    </div>
  );
}
