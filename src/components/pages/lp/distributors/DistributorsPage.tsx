import { ArrowDown, ArrowRight, Check, ShieldCheck, Star } from 'lucide-react';
import Image, { getImageProps } from 'next/image';
import FaqAccordion from '@/components/pages/our-work/shared/FaqAccordion';
import {
  DISTRIBUTOR_CALL_STEPS,
  DISTRIBUTOR_CLIENT_VIDEOS,
  DISTRIBUTOR_CLOSING,
  DISTRIBUTOR_EXAMPLE,
  DISTRIBUTOR_FAQS,
  DISTRIBUTOR_GUARANTEE,
  DISTRIBUTOR_HERO,
  DISTRIBUTOR_ORDER_LINES,
  DISTRIBUTOR_PLAN,
  DISTRIBUTOR_PRICE_NOTES,
  DISTRIBUTOR_PRICES,
  DISTRIBUTOR_RATINGS,
  DISTRIBUTOR_RESULT,
  DISTRIBUTOR_TRACK_RECORD,
  formatUsd,
} from '@/constants/component/lp-distributors-data';
import { SITE_EMAIL, SITE_EMAIL_HREF, SITE_NAME, SITE_URL } from '@/constants/site';
import CalendlyInline from '../CalendlyInline';
import LpFooter from '../LpFooter';
import ClientVideo from './ClientVideo';
import Stamp from './Stamp';
import { primaryButton, sectionTitle } from './styles';
import VslFrame from './VslFrame';

const PRICE = formatUsd(DISTRIBUTOR_PRICES.firstAutomation);

/** The column the offer, the questions and the closing share, so they start at one left edge. */
const COLUMN = 'mx-auto max-w-[42rem]';

/**
 * Each platform's mark, set in type in the platform's own colours (no logo files): G2's is its red
 * circle, Clutch's its navy one.
 */
const PLATFORM_MARK = {
  Clutch: { text: 'C', className: 'bg-[#17313b] text-white' },
  G2: { text: 'G2', className: 'bg-[#ff492c] text-white' },
} as const;

/**
 * Ratings and track record, as badges. In the hero they are plain, so nobody leaves the page from
 * the first screen; under the client videos they link to the profiles, for anyone checking. On
 * phones the hero keeps the two ratings only, so they stay on the first screen under the button.
 */
function TrustRow({
  dark = false,
  links = false,
  ratingsOnlyOnPhones = false,
  className = '',
}: {
  dark?: boolean;
  links?: boolean;
  ratingsOnlyOnPhones?: boolean;
  className?: string;
}) {
  const box = `flex h-full items-center gap-sm rounded-xl border py-xs pr-md text-left ${
    dark ? 'border-neutral-700 bg-neutral-900' : 'border-neutral-200 bg-white'
  }`;
  const badge = `${box} pl-xs`;
  const strong = dark ? 'text-neutral-50' : 'text-neutral-900';
  const soft = dark ? 'text-neutral-400' : 'text-neutral-600';
  return (
    <ul
      className={`flex flex-wrap items-stretch gap-xs sm:gap-sm ${className}`}
      aria-label="Ratings and track record"
    >
      {DISTRIBUTOR_RATINGS.map(({ platform, score, href }) => {
        const mark = PLATFORM_MARK[platform];
        const inner = (
          <>
            <span
              aria-hidden
              className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-[0.8125rem] font-black tracking-tight ring-1 ring-white/20 ring-inset ${mark.className}`}
            >
              {mark.text}
            </span>
            <span className="flex flex-col leading-tight">
              <span className="flex items-center gap-1">
                <span className={`text-sm font-bold ${strong}`}>{score}</span>
                <span className="flex" aria-hidden>
                  {[0, 1, 2, 3, 4].map((n) => (
                    <Star key={n} className="h-3 w-3 fill-primary text-primary" />
                  ))}
                </span>
              </span>
              <span className={`text-xs ${soft}`}>on {platform}</span>
            </span>
          </>
        );
        const label = `Rated ${score} out of 5 on ${platform}`;
        return (
          <li key={platform}>
            {links ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${label}: view the profile (opens in a new tab)`}
                className={`${badge} transition-colors hover:border-neutral-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary`}
              >
                {inner}
              </a>
            ) : (
              <span role="img" aria-label={label} className={badge}>
                {inner}
              </span>
            )}
          </li>
        );
      })}
      <li className={`${box} pl-md ${ratingsOnlyOnPhones ? 'max-sm:hidden' : ''}`}>
        <span className="flex flex-col leading-tight">
          <span className={`text-sm font-bold ${strong}`}>{DISTRIBUTOR_TRACK_RECORD.figure}</span>
          <span className={`text-xs ${soft}`}>{DISTRIBUTOR_TRACK_RECORD.label}</span>
        </span>
      </li>
    </ul>
  );
}

/**
 * A picture of the example order. Phones get a tight crop of the order lines, because the whole
 * document would be too small to read there.
 */
function ExamplePicture({ alt, wide, phone }: (typeof DISTRIBUTOR_EXAMPLE.steps)[number]) {
  const wideSizes = '(min-width: 1440px) 41rem, 50vw';
  const {
    props: { srcSet: wideSrcSet, width, height },
  } = getImageProps({ alt, sizes: wideSizes, ...wide });
  const {
    props: { srcSet: phoneSrcSet, ...img },
  } = getImageProps({ alt, sizes: 'calc(100vw - 3rem)', ...phone });
  return (
    <picture>
      <source
        media="(min-width: 768px)"
        srcSet={wideSrcSet}
        sizes={wideSizes}
        width={width}
        height={height}
      />
      <img {...img} srcSet={phoneSrcSet} alt={alt} className="h-auto w-full" />
    </picture>
  );
}

/** One order before and after: the emailed PO and the draft it became in QuickBooks. */
function ExampleOrder() {
  const { title, cost, after, note, steps } = DISTRIBUTOR_EXAMPLE;
  return (
    <section aria-labelledby="example-heading" className="site-section py-2xl md:py-[5rem]">
      <div className="site-container">
        <h2 id="example-heading" className={`${sectionTitle} max-w-[40rem] text-neutral-900`}>
          {title}
        </h2>
        <p className="mt-md max-w-[40rem] text-pretty text-base leading-relaxed text-neutral-700 md:text-lg">
          <span className="font-semibold text-neutral-900">{cost}</span> {after}
        </p>
        <ol className="mt-xl grid grid-cols-1 gap-xl md:grid-cols-2 md:gap-lg">
          {steps.map((step) => (
            <li key={step.label}>
              <figure>
                <div className="overflow-hidden rounded-md border border-neutral-300 bg-white shadow-md">
                  <ExamplePicture {...step} />
                </div>
                <figcaption className="mt-md text-pretty text-sm leading-relaxed text-neutral-700">
                  <span className="block text-base font-bold text-neutral-900">{step.label}</span>
                  {step.text}
                </figcaption>
              </figure>
            </li>
          ))}
        </ol>
        <p className="mt-lg text-xs text-neutral-600">{note}</p>
      </div>
    </section>
  );
}

/** A named client and their number, first in the proof section once a client approves it. */
function NamedResult({
  figure,
  figureLabel,
  quote,
  name,
  role,
}: NonNullable<typeof DISTRIBUTOR_RESULT>) {
  return (
    <figure className="mt-xl grid grid-cols-1 gap-lg rounded-xl bg-neutral-900 p-lg ring-1 ring-neutral-800 md:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] md:items-center md:p-xl">
      <div>
        <p className="text-5xl font-black tracking-tight text-primary">{figure}</p>
        <p className="mt-xs text-sm text-neutral-300">{figureLabel}</p>
      </div>
      <div>
        <blockquote className="text-pretty text-base leading-relaxed md:text-lg">
          “{quote}”
        </blockquote>
        <figcaption className="mt-md text-sm">
          <span className="font-semibold">{name}</span>
          <span className="text-neutral-400">, {role}</span>
        </figcaption>
      </div>
    </figure>
  );
}

/**
 * The offer as the document a distributor's team approves all day: a sales order, ready for their
 * approval. Every line, the total and the guarantee's terms come from the approved offer in
 * lp-distributors-data.ts. The terms sit on the order itself, under the total, as on a real one.
 */
function SalesOrder() {
  return (
    <div
      data-order
      className="relative overflow-hidden rounded-md border border-neutral-300 bg-white shadow-md"
    >
      <div className="flex items-center justify-between gap-md border-b border-neutral-200 px-md py-md sm:px-lg">
        <span className="flex items-center gap-sm">
          <Image src="/favicon.svg" alt="" width={24} height={24} />
          <span className="font-bold text-neutral-900">{SITE_NAME}</span>
        </span>
        <span className="text-right">
          <span className="block text-xs text-neutral-600">Sales order</span>
          <span className="mt-0.5 inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-sm py-0.5 text-xs font-semibold text-neutral-900">
            <span className="h-1.5 w-1.5 rounded-full bg-primary-dark" aria-hidden />
            Ready to approve
          </span>
        </span>
      </div>
      <dl className="grid grid-cols-2 gap-md border-b border-neutral-200 bg-neutral-50 px-md py-sm text-sm sm:px-lg">
        <div>
          <dt className="text-xs text-neutral-600">Customer</dt>
          <dd className="font-semibold text-neutral-900">Your order desk</dd>
        </div>
        <div>
          <dt className="text-xs text-neutral-600">Live by</dt>
          <dd className="font-semibold text-neutral-900">
            Day 14<span aria-hidden>†</span>
          </dd>
        </div>
      </dl>

      <table className="w-full text-left text-sm">
        <caption className="sr-only">What the fixed price includes</caption>
        <thead>
          <tr className="border-b border-neutral-200 text-xs text-neutral-600">
            <th scope="col" className="px-md py-sm font-medium sm:px-lg">
              Item
            </th>
            <th scope="col" className="px-md py-sm text-right font-medium sm:px-lg">
              Amount
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100 [&>tr:last-child>td]:pb-lg">
          {DISTRIBUTOR_ORDER_LINES.map((line) => (
            <tr key={line.item} className="align-top">
              <td className="px-md py-sm sm:px-lg">
                <span className="font-semibold text-neutral-900">{line.item}</span>
                {line.note ? (
                  <span className="mt-0.5 block text-xs leading-relaxed text-neutral-600">
                    {line.note}
                  </span>
                ) : null}
              </td>
              <td className="whitespace-nowrap px-md py-sm text-right font-mono tabular-nums text-neutral-900 sm:px-lg">
                {line.amount === null ? (
                  <span className="font-sans text-neutral-600">Included</span>
                ) : (
                  formatUsd(line.amount)
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* The total. The stamp straddles the heavy rule above it, as if pressed onto the page. */}
      <div className="flex flex-col items-start gap-md border-t-2 border-neutral-900 px-md pt-lg pb-lg sm:flex-row sm:items-end sm:justify-between sm:px-lg">
        <div className="-mt-[2.4rem] pl-xs">
          <Stamp lines={DISTRIBUTOR_GUARANTEE.stamp} />
        </div>
        <p className="sm:text-right">
          <span className="block text-xs text-neutral-600">Total, fixed price</span>
          <span className="block text-5xl leading-none font-black tracking-tight tabular-nums text-neutral-950 sm:text-6xl">
            {PRICE}
          </span>
          <span className="mt-xs block text-sm text-neutral-700">
            {DISTRIBUTOR_PRICE_NOTES.payment}
          </span>
        </p>
      </div>

      <div className="border-t border-neutral-200 px-md py-md text-sm leading-relaxed text-neutral-700 sm:px-lg">
        <p className="font-bold text-neutral-900">
          <span aria-hidden>† </span>
          {DISTRIBUTOR_GUARANTEE.title}
        </p>
        <p className="mt-xs">{DISTRIBUTOR_GUARANTEE.line}</p>
        <ul className="mt-sm list-disc space-y-xs pl-lg marker:text-neutral-400">
          {DISTRIBUTOR_GUARANTEE.terms.map((term) => (
            <li key={term}>{term}</li>
          ))}
        </ul>
      </div>

      <div
        id="offer-cta"
        className="border-t border-neutral-200 bg-neutral-50 px-md py-md sm:px-lg"
      >
        <a href="#start" className={`w-full ${primaryButton}`}>
          {DISTRIBUTOR_HERO.cta}
          <ArrowRight size={16} aria-hidden />
        </a>
        <p className="mt-sm text-center text-sm text-neutral-700">{DISTRIBUTOR_HERO.ctaNote}</p>
      </div>
    </div>
  );
}

/**
 * /lp/distributors (distributors.stack360.co): the Meta landing page for US wholesale
 * distributors. Video first, then the calendar, one order before and after, client videos, the offer
 * and the questions, with as few words as the decision needs (Waris, 23 Dec 2026, after the
 * HiddenGem Media page). No form: a Calendly booking is the lead, and CalendlyInline sends it to the
 * enquiry pipeline. Design pass after the impeccable design review on 24 Dec 2026; the example order
 * and the plan beside the price came from the offer review on 29 Dec.
 */
export default function DistributorsPage() {
  const [videoFeature, ...videoRest] = DISTRIBUTOR_CLIENT_VIDEOS;

  return (
    <>
      {/* The site's navbar bar without the menu: nothing here leads off the page. */}
      <header className="sticky top-0 z-50 w-full border-b border-neutral-200 bg-neutral-50 shadow-xs">
        <div className="site-container flex h-14 items-center justify-between gap-md sm:h-18">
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
          <a
            href="#start"
            className="inline-flex min-h-11 items-center whitespace-nowrap rounded-sm bg-primary px-md text-xs font-bold uppercase tracking-wider text-white shadow-sm transition-colors hover:bg-primary-dark hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-950"
          >
            <span className="sm:hidden">Free review</span>
            <span className="hidden sm:inline">Book a free review</span>
          </a>
        </div>
      </header>

      <main id="main-content" className="lp-distributors relative z-10">
        {/* Hero: the ad's promise in one line, the video, one button. */}
        <section className="site-section pt-md pb-2xl md:pt-xl">
          <div className="site-container flex flex-col items-center text-center">
            <h1 className="max-w-4xl text-balance text-4xl font-black leading-[1.05] tracking-tight text-neutral-900 md:text-6xl">
              {DISTRIBUTOR_HERO.h1}
            </h1>
            <p className="mt-sm max-w-[42rem] text-pretty text-base leading-relaxed text-neutral-700 md:mt-md md:text-lg">
              <span className="sm:hidden">{DISTRIBUTOR_HERO.subheadShort}</span>
              <span className="hidden sm:inline">{DISTRIBUTOR_HERO.subhead}</span>
            </p>
            <div className="mt-md w-full max-w-4xl md:mt-lg">
              <VslFrame />
            </div>
            <a
              id="hero-cta"
              href="#start"
              className={`mt-md w-full sm:w-auto md:mt-lg ${primaryButton}`}
            >
              {DISTRIBUTOR_HERO.cta}
              <ArrowRight size={16} aria-hidden />
            </a>
            <p className="mt-sm max-w-[30rem] text-balance text-sm font-semibold leading-relaxed text-neutral-800 md:max-w-[50rem]">
              <ShieldCheck
                className="mr-1.5 -mt-0.5 inline h-4 w-4 align-middle text-primary-dark"
                aria-hidden
              />
              {DISTRIBUTOR_HERO.guarantee}
            </p>
            <TrustRow ratingsOnlyOnPhones className="mt-lg justify-center" />
          </div>
        </section>

        {/*
          #start: the calendar. Every "book" link on the page lands here. On phones the calendar comes
          straight after the heading, so a tap on "Book" lands on the times; on wide screens the
          heading, steps and offer sit in a column beside it that stays in view.
        */}
        <section
          id="start"
          aria-labelledby="start-heading"
          className="site-section border-y border-neutral-200 bg-neutral-100 pt-lg pb-xl sm:py-2xl"
        >
          <div className="site-container grid grid-cols-1 gap-lg lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-x-2xl">
            <div className="contents lg:sticky lg:top-28 lg:block lg:self-start">
              <div>
                <h2
                  id="start-heading"
                  className="text-balance text-3xl font-black leading-[1.05] tracking-tight text-neutral-900 lg:text-[clamp(2.25rem,3.4vw,2.75rem)]"
                >
                  Pick a time. Bring three recent POs.
                </h2>
                <p className="mt-sm text-pretty text-base leading-relaxed text-neutral-700">
                  A free 20-minute video call about your order desk.
                </p>
                <p className="mt-xs text-pretty text-sm leading-relaxed text-neutral-700">
                  {DISTRIBUTOR_CLOSING.fit}
                </p>
              </div>
              <div className="order-3 lg:order-none lg:mt-xl">
                <ul className="space-y-md">
                  {DISTRIBUTOR_CALL_STEPS.map((step) => (
                    <li key={step} className="flex gap-sm text-sm leading-relaxed text-neutral-800">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary-dark" aria-hidden />
                      {step}
                    </li>
                  ))}
                </ul>
                <a
                  href="#offer"
                  className="group mt-xl flex items-center justify-between gap-md rounded-md border border-neutral-300 bg-white px-md py-sm shadow-xs transition-colors hover:border-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-950"
                >
                  <span>
                    <span className="block text-xs text-neutral-600">Total, fixed price</span>
                    <span className="block text-2xl font-black tracking-tight tabular-nums text-neutral-950">
                      {PRICE}
                    </span>
                  </span>
                  <span className="flex items-center gap-sm text-right text-xs font-black uppercase leading-tight tracking-wide text-primary-dark">
                    {DISTRIBUTOR_GUARANTEE.stamp[0]}
                    <br />
                    {DISTRIBUTOR_GUARANTEE.stamp[1]}
                    <ArrowDown
                      className="h-4 w-4 shrink-0 text-neutral-500 transition-transform group-hover:translate-y-0.5"
                      aria-hidden
                    />
                  </span>
                </a>
                <p className="mt-lg text-sm text-neutral-700">
                  No time that suits?{' '}
                  <a
                    href={SITE_EMAIL_HREF}
                    className="font-semibold text-neutral-900 underline underline-offset-2 hover:text-neutral-950"
                  >
                    Email {SITE_EMAIL}
                  </a>
                </p>
              </div>
            </div>
            {/* Calendly needs at least 320px, so on phones the calendar runs edge to edge. */}
            <div className="order-2 -mx-lg overflow-hidden border-y border-neutral-200 bg-white sm:mx-0 sm:rounded-xl sm:border sm:shadow-sm lg:order-none">
              <CalendlyInline />
            </div>
          </div>
        </section>

        <ExampleOrder />

        {/* Proof on the dark field: what we build, then clients on camera. */}
        <section
          aria-labelledby="proof-heading"
          className="site-section bg-neutral-950 py-2xl text-neutral-50 md:py-[5rem]"
        >
          <div className="site-container">
            <h2 id="proof-heading" className={`${sectionTitle} max-w-[40rem] text-neutral-50`}>
              We build order and stock systems
            </h2>
            <p className="mt-md max-w-[40rem] text-pretty text-base leading-relaxed text-neutral-300 md:text-lg">
              Order and stock systems we’ve built include{' '}
              <span className="font-semibold text-neutral-50">AutoBuffy</span>,{' '}
              <span className="font-semibold text-neutral-50">BuffyHub</span>,{' '}
              <span className="font-semibold text-neutral-50">Westar</span> and{' '}
              <span className="font-semibold text-neutral-50">Natif.ai</span>. Three clients we’ve
              built for, on camera.
            </p>
            {DISTRIBUTOR_RESULT ? <NamedResult {...DISTRIBUTOR_RESULT} /> : null}
            <div className="mt-xl md:mt-2xl">
              <ClientVideo {...videoFeature} layout="feature" />
            </div>
            <ul className="mt-xl grid grid-cols-1 gap-xl border-t border-neutral-800 pt-xl md:mt-2xl md:grid-cols-2 md:gap-2xl">
              {videoRest.map((video) => (
                <li key={video.title}>
                  <ClientVideo {...video} layout="compact" />
                </li>
              ))}
            </ul>
            <TrustRow dark links className="mt-2xl border-t border-neutral-800 pt-xl" />
          </div>
        </section>

        {/* The offer, as a sales order, with the guarantee's terms printed on it. */}
        <section
          id="offer"
          aria-labelledby="offer-heading"
          className="site-section py-2xl md:py-[5rem]"
        >
          <div className="site-container">
            <div className={COLUMN}>
              <h2 id="offer-heading" className={`${sectionTitle} text-neutral-900`}>
                One automation. One fixed price.
              </h2>
              <p className="mt-md text-pretty text-sm leading-relaxed text-neutral-700">
                {DISTRIBUTOR_PRICE_NOTES.anchor}
              </p>
              <dl className="mt-lg grid grid-cols-1 gap-md border-y border-neutral-200 py-md sm:grid-cols-3 sm:gap-lg">
                {DISTRIBUTOR_PLAN.map(({ when, what }) => (
                  <div key={when}>
                    <dt className="text-sm font-bold text-neutral-900">{when}</dt>
                    <dd className="mt-0.5 text-pretty text-sm leading-relaxed text-neutral-700">
                      {what}
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="mt-xl">
                <SalesOrder />
              </div>
              <p className="mt-lg text-pretty text-sm leading-relaxed text-neutral-700">
                {DISTRIBUTOR_PRICE_NOTES.next}
              </p>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="faq-heading"
          className="site-section border-t border-neutral-200 py-2xl md:py-[5rem]"
        >
          <div className="site-container">
            <div className={COLUMN}>
              <h2 id="faq-heading" className={`${sectionTitle} mb-xl text-neutral-900`}>
                Questions distributors ask first
              </h2>
              <FaqAccordion items={DISTRIBUTOR_FAQS} />
            </div>
          </div>
        </section>

        <section
          id="closing"
          aria-labelledby="closing-heading"
          className="site-section border-t border-neutral-200 bg-neutral-100 py-2xl md:py-[5rem]"
        >
          <div className="site-container">
            <div className={COLUMN}>
              <h2 id="closing-heading" className={`${sectionTitle} text-neutral-900`}>
                {DISTRIBUTOR_CLOSING.title}
              </h2>
              <p className="mt-md text-pretty text-base leading-relaxed text-neutral-700">
                {DISTRIBUTOR_CLOSING.fit}
              </p>
              <div className="mt-xl flex flex-col gap-sm sm:items-start">
                <a href="#start" className={`w-full sm:w-auto ${primaryButton}`}>
                  {DISTRIBUTOR_HERO.cta}
                  <ArrowRight size={16} aria-hidden />
                </a>
                <p className="text-center text-sm font-semibold text-neutral-800 sm:text-left">
                  {PRICE}, fixed. {DISTRIBUTOR_GUARANTEE.title}.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <LpFooter linkBase={SITE_URL} registration={false} />
    </>
  );
}
