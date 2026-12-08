import { ArrowRight, FileSpreadsheet, FileText, MessageCircle } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import LpFooter from '@/components/pages/lp/LpFooter';
import UtmLink from '@/components/pages/lp/UtmLink';
import { KIT_WHATSAPP_LINK } from '@/constants/component/lp-data';
import { MTD_KIT_FILES } from '@/constants/mtd-kit';
import { pageMeta } from '@/constants/seo';
import { SITE_NAME } from '@/constants/site';

/**
 * /kit: both files of the MTD client-chasing kit on one page (HQ, 4 Dec 2026). The Meta lead
 * form's thank-you screen has a single button, and GoHighLevel can't email the files yet, so the
 * button leads here. Unlisted: not in the sitemap or any menu, and kept out of search.
 */
export const metadata: Metadata = {
  ...pageMeta({
    title: 'Your MTD client-chasing kit',
    description:
      'Download the MTD client-chasing kit: the PDF guide and the Excel records tracker.',
    path: '/kit',
  }),
  robots: { index: false, follow: false },
};

const ICONS = [FileText, FileSpreadsheet] as const;

const downloadButton =
  'inline-flex min-h-11 w-full items-center justify-center gap-xs rounded-sm bg-primary px-lg py-sm text-sm font-bold text-neutral-50 shadow-md transition-colors hover:bg-primary-dark hover:text-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:w-auto';

const bookButton =
  'inline-flex min-h-11 w-full items-center justify-center gap-xs rounded-sm bg-neutral-900 px-lg py-sm text-sm font-bold text-neutral-50 shadow-md transition-colors hover:bg-neutral-800 hover:text-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:w-auto';

/** The same secondary WhatsApp button as the /lp hero. */
const whatsAppButton =
  'inline-flex min-h-11 w-full items-center justify-center gap-xs rounded-sm border border-neutral-300 bg-neutral-50 px-lg py-sm text-sm font-bold text-neutral-800 transition-colors hover:border-[#25D366] hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:w-auto';

export default function KitPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="relative z-10 w-full border-b border-neutral-200 bg-neutral-50/90 shadow-xs backdrop-blur-md">
        <div className="site-container flex h-16 items-center sm:h-18">
          <span className="flex items-center gap-sm">
            <Image src="/favicon.svg" alt="" width={32} height={32} priority />
            <Image
              src="/stack360-text.svg"
              alt={SITE_NAME}
              width={108}
              height={20}
              priority
              className="h-5 w-auto"
            />
          </span>
        </div>
      </header>

      <main id="main-content" className="relative z-10 flex-1">
        <section className="site-section py-xl md:py-2xl">
          <div className="site-container">
            <div className="max-w-3xl">
              <p className="font-mono text-xs font-bold uppercase tracking-widest text-primary">
                MTD client-chasing kit
              </p>
              <h1 className="mt-sm text-balance text-3xl font-black leading-tight tracking-tight text-neutral-900 sm:text-4xl">
                Your kit is ready
              </h1>
              <p className="mt-md max-w-[40rem] text-pretty text-base leading-relaxed text-neutral-600 md:text-lg">
                Two files: the PDF guide and the Excel records tracker it refers to. Save both.
              </p>

              <ul className="mt-xl grid grid-cols-1 gap-md md:grid-cols-2">
                {MTD_KIT_FILES.map((file, index) => {
                  const Icon = ICONS[index] ?? FileText;
                  return (
                    <li
                      key={file.path}
                      className="flex flex-col gap-md rounded-xl border border-primary/30 bg-neutral-50 p-md shadow-sm sm:p-lg"
                    >
                      <div className="flex items-start gap-sm">
                        <Icon className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
                        <p className="text-sm leading-relaxed text-neutral-700">{file.label}</p>
                      </div>
                      <a href={file.path} download className={`mt-auto ${downloadButton}`}>
                        {file.button}
                      </a>
                    </li>
                  );
                })}
              </ul>

              {/* The Meta form's thank-you screen can only link here, so this is where a kit lead
                  is offered the call (HQ, 7 Dec 2026). */}
              <div className="mt-xl max-w-[40rem] rounded-xl border border-primary/30 bg-primary/5 p-md sm:p-lg">
                <p className="text-lg font-bold text-neutral-900">
                  Rather have the chasing done for you?
                </p>
                <p className="mt-xs text-pretty text-sm leading-relaxed text-neutral-700">
                  We automate the requests and reminders, so they go out on their own until each
                  client's records arrive, and your team hears as soon as files land. On a free
                  20-minute review we'll tell you what we'd automate first.
                </p>
                <div className="mt-md flex flex-col gap-sm sm:flex-row">
                  <UtmLink href="/lp/accounting-automation#book" className={bookButton}>
                    Book your free review
                    <ArrowRight size={16} aria-hidden />
                  </UtmLink>
                  <a
                    href={KIT_WHATSAPP_LINK}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={whatsAppButton}
                  >
                    <MessageCircle size={16} className="text-[#1DA851]" aria-hidden />
                    Or WhatsApp us
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <LpFooter />
    </div>
  );
}
