import { ArrowRight, Check, ShieldCheck, Star } from 'lucide-react';
import Image from 'next/image';
import FaqAccordion from '@/components/pages/our-work/shared/FaqAccordion';
import {
  DISTRIBUTOR_CALL_STEPS,
  DISTRIBUTOR_CLIENT_VIDEOS,
  DISTRIBUTOR_CLOSING,
  DISTRIBUTOR_FAQS,
  DISTRIBUTOR_GUARANTEE,
  DISTRIBUTOR_HERO,
  DISTRIBUTOR_ORDER_LINES,
  DISTRIBUTOR_PRICE_NOTES,
  DISTRIBUTOR_PRICES,
  DISTRIBUTOR_RESULT,
  DISTRIBUTOR_TRUST,
  formatUsd,
} from '@/constants/component/lp-distributors-data';
import { SITE_EMAIL, SITE_EMAIL_HREF, SITE_NAME, SITE_URL } from '@/constants/site';
import CalendlyInline from '../CalendlyInline';
import LpFooter from '../LpFooter';
import ClientVideo from './ClientVideo';
import VslFrame from './VslFrame';

const sectionTitle = 'text-balance text-3xl font-bold tracking-tight md:text-4xl';
const primaryButton =
  'inline-flex min-h-12 items-center justify-center gap-xs rounded-sm bg-primary px-lg py-md sm:px-xl text-sm font-bold text-neutral-50 shadow-md transition-colors hover:bg-primary-dark hover:text-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:text-base';

function TrustRow({ dark = false, className = '' }: { dark?: boolean; className?: string }) {
  const text = dark ? 'text-neutral-300' : 'text-neutral-700';
  return (
    <ul
      className={`flex flex-wrap gap-x-lg gap-y-xs ${className}`}
      aria-label="Ratings and track record"
    >
      {DISTRIBUTOR_TRUST.map((item) => (
        <li key={item.label} className={`flex items-center gap-xs text-xs sm:text-sm ${text}`}>
          <Star className="h-3.5 w-3.5 shrink-0 fill-primary text-primary" aria-hidden />
          {item.href ? (
            <a
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`underline underline-offset-2 hover:text-primary ${text} ${
                dark ? 'decoration-neutral-600' : 'decoration-neutral-300'
              }`}
            >
              {item.label}
            </a>
          ) : (
            item.label
          )}
        </li>
      ))}
    </ul>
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
 * The offer as the document a distributor's team approves all day: a sales order. Every line and
 * the total come from the approved offer in lp-distributors-data.ts.
 */
function SalesOrder() {
  return (
    <div className="relative mx-auto max-w-[42rem] overflow-hidden rounded-md border border-neutral-300 bg-white shadow-md">
      <div className="flex items-start justify-between gap-md border-b border-neutral-200 px-lg py-md">
        <span className="flex items-center gap-sm">
          <Image src="/favicon.svg" alt="" width={24} height={24} />
          <span className="font-bold text-neutral-900">{SITE_NAME}</span>
        </span>
        <span className="text-right">
          <span className="block text-xs text-neutral-500">Sales order</span>
          <span className="font-mono text-sm font-bold text-neutral-900">SO-0001</span>
        </span>
      </div>
      <dl className="grid grid-cols-2 gap-md border-b border-neutral-200 bg-neutral-50 px-lg py-sm text-sm">
        <div>
          <dt className="text-xs text-neutral-500">Customer</dt>
          <dd className="font-semibold text-neutral-900">Your order desk</dd>
        </div>
        <div>
          <dt className="text-xs text-neutral-500">Live by</dt>
          <dd className="font-semibold text-neutral-900">Day 14</dd>
        </div>
      </dl>

      <table className="w-full text-left text-sm">
        <caption className="sr-only">What the fixed price includes</caption>
        <thead>
          <tr className="border-b border-neutral-200 text-xs text-neutral-500">
            <th scope="col" className="px-lg py-sm font-medium">
              Item
            </th>
            <th scope="col" className="px-lg py-sm text-right font-medium">
              Amount
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100">
          {DISTRIBUTOR_ORDER_LINES.map((line) => (
            <tr key={line.item} className="align-top">
              <td className="px-lg py-sm">
                <span className="font-semibold text-neutral-900">{line.item}</span>
                {line.note ? (
                  <span className="mt-0.5 block text-xs leading-relaxed text-neutral-600">
                    {line.note}
                  </span>
                ) : null}
              </td>
              <td className="whitespace-nowrap px-lg py-sm text-right font-mono tabular-nums text-neutral-900">
                {line.amount === null ? (
                  <span className="font-sans text-neutral-500">Included</span>
                ) : (
                  formatUsd(line.amount)
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex flex-col-reverse items-start gap-lg border-t-2 border-neutral-900 px-lg py-lg sm:flex-row sm:items-center sm:justify-between">
        <p className="stamp inline-block rounded-sm border-2 border-primary px-md py-xs text-sm leading-tight font-black uppercase tracking-wide text-primary">
          Live in 14 days
          <br />
          or your deposit back
        </p>
        <p className="text-left sm:text-right">
          <span className="block text-xs text-neutral-500">Total, fixed price</span>
          <span className="text-4xl font-black tracking-tight tabular-nums text-neutral-900">
            {formatUsd(DISTRIBUTOR_PRICES.firstAutomation)}
          </span>
          <span className="block text-xs text-neutral-600">{DISTRIBUTOR_PRICE_NOTES.payment}</span>
        </p>
      </div>

      <div className="border-t border-neutral-200 bg-neutral-50 px-lg py-md">
        <a href="#start" className={`w-full ${primaryButton}`}>
          {DISTRIBUTOR_HERO.cta}
          <ArrowRight size={16} aria-hidden />
        </a>
      </div>
    </div>
  );
}

/**
 * /lp/distributors (distributors.stack360.co): the Meta landing page for US wholesale
 * distributors. Video first, then the calendar, then proof, the offer and the questions, with as
 * few words as the decision needs (Waris, 23 Dec 2026, after the HiddenGem Media page). No form:
 * a Calendly booking is the lead, and CalendlyInline sends it to the enquiry pipeline.
 */
export default function DistributorsPage() {
  return (
    <>
      {/* The site's navbar bar without the menu: nothing here leads off the page. */}
      <header className="sticky top-0 z-50 w-full border-b border-neutral-200 bg-neutral-50/90 shadow-xs backdrop-blur-md">
        <div className="site-container flex h-16 items-center justify-between gap-md sm:h-18">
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
            className="inline-flex min-h-10 items-center whitespace-nowrap rounded-sm bg-primary px-md text-xs font-bold uppercase tracking-wider text-white shadow-sm transition-colors hover:bg-primary-dark hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span className="sm:hidden">Free review</span>
            <span className="hidden sm:inline">Book a free review</span>
          </a>
        </div>
      </header>

      <main id="main-content" className="relative z-10">
        {/* Hero: the ad's promise in one line, then the video, then one button. */}
        <section className="site-section pt-lg pb-2xl md:pt-2xl">
          <div className="site-container flex flex-col items-center text-center">
            <h1 className="max-w-4xl text-balance text-4xl font-black leading-[1.05] tracking-tight text-neutral-900 md:text-6xl">
              {DISTRIBUTOR_HERO.h1}
            </h1>
            <p className="mt-md max-w-[42rem] text-pretty text-base leading-relaxed text-neutral-700 md:text-lg">
              <span className="sm:hidden">{DISTRIBUTOR_HERO.subheadShort}</span>
              <span className="hidden sm:inline">{DISTRIBUTOR_HERO.subhead}</span>
            </p>
            <div className="mt-lg w-full max-w-4xl text-left md:mt-xl">
              <VslFrame />
            </div>
            <a href="#start" className={`mt-lg w-full sm:w-auto md:mt-xl ${primaryButton}`}>
              {DISTRIBUTOR_HERO.cta}
              <ArrowRight size={16} aria-hidden />
            </a>
            <p className="mt-md flex items-start gap-xs text-left text-sm font-semibold text-neutral-800 sm:items-center">
              <ShieldCheck className="h-5 w-5 shrink-0 text-primary" aria-hidden />
              {DISTRIBUTOR_HERO.guarantee}
            </p>
            <TrustRow className="mt-lg justify-center" />
          </div>
        </section>

        {/*
          #start: the calendar. Every "book" link on the page lands here. On phones the calendar comes
          straight after the heading, so a tap on "Book" lands on the times, not on text; on wide
          screens the details sit to its left.
        */}
        <section
          id="start"
          aria-labelledby="start-heading"
          className="site-section scroll-mt-16 border-y border-neutral-200 bg-neutral-100 pt-lg pb-xl sm:scroll-mt-20 sm:py-2xl"
        >
          <div className="site-container grid grid-cols-1 gap-lg lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:grid-rows-[auto_1fr] lg:gap-x-2xl">
            <div className="lg:col-start-1 lg:row-start-1">
              <h2 id="start-heading" className={`${sectionTitle} text-neutral-900`}>
                Pick a time. Bring three recent POs.
              </h2>
              <p className="mt-sm text-pretty text-base leading-relaxed text-neutral-700">
                A free 20-minute video call about your order desk.
              </p>
            </div>
            {/* Calendly needs at least 320px, so on phones the calendar runs edge to edge. */}
            <div className="-mx-lg overflow-hidden border-y border-neutral-200 bg-white sm:mx-0 sm:rounded-xl sm:border sm:shadow-sm lg:col-start-2 lg:row-span-2 lg:row-start-1">
              <CalendlyInline otherWay="" />
            </div>
            <div className="lg:col-start-1 lg:row-start-2">
              <ul className="space-y-md">
                {DISTRIBUTOR_CALL_STEPS.map((step) => (
                  <li key={step} className="flex gap-sm text-sm leading-relaxed text-neutral-800">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                    {step}
                  </li>
                ))}
              </ul>
              <p className="mt-lg text-sm text-neutral-600">
                No time that suits?{' '}
                <a
                  href={SITE_EMAIL_HREF}
                  className="font-semibold text-neutral-800 underline underline-offset-2 hover:text-primary"
                >
                  Email {SITE_EMAIL}
                </a>
              </p>
            </div>
          </div>
        </section>

        {/* Proof on the dark field: clients on camera, then the record. */}
        <section
          aria-labelledby="proof-heading"
          className="site-section bg-neutral-950 py-2xl text-neutral-50 md:py-[5rem]"
        >
          <div className="site-container">
            <h2 id="proof-heading" className={`${sectionTitle} text-neutral-50`}>
              In their own words
            </h2>
            <p className="mt-sm max-w-[42rem] text-base text-neutral-300">
              Three clients we’ve built for, on camera.
            </p>
            {DISTRIBUTOR_RESULT ? <NamedResult {...DISTRIBUTOR_RESULT} /> : null}
            <ul className="mt-xl grid grid-cols-1 gap-xl md:grid-cols-3 md:gap-lg">
              {DISTRIBUTOR_CLIENT_VIDEOS.map((video) => (
                <li key={video.title}>
                  <ClientVideo {...video} />
                </li>
              ))}
            </ul>
            <div className="mt-2xl flex flex-col gap-md border-t border-neutral-800 pt-lg lg:flex-row lg:items-center lg:justify-between">
              <p className="max-w-[36rem] text-sm leading-relaxed text-neutral-300">
                Order and stock systems we’ve built include{' '}
                <span className="font-semibold text-neutral-50">AutoBuffy</span>,{' '}
                <span className="font-semibold text-neutral-50">BuffyHub</span>,{' '}
                <span className="font-semibold text-neutral-50">Westar</span> and{' '}
                <span className="font-semibold text-neutral-50">Natif.ai</span>.
              </p>
              <TrustRow dark />
            </div>
          </div>
        </section>

        {/* The offer, as a sales order, with the guarantee's terms underneath. */}
        <section
          id="offer"
          aria-labelledby="offer-heading"
          className="site-section scroll-mt-20 py-2xl md:py-[5rem]"
        >
          <div className="site-container">
            <div className="mx-auto max-w-[42rem] text-center">
              <h2 id="offer-heading" className={`${sectionTitle} text-neutral-900`}>
                One automation. One fixed price.
              </h2>
              <p className="mt-sm text-sm text-neutral-600">{DISTRIBUTOR_PRICE_NOTES.anchor}</p>
            </div>
            <div className="mt-xl">
              <SalesOrder />
            </div>
            <div className="mx-auto mt-lg max-w-[42rem] space-y-sm text-xs leading-relaxed text-neutral-600">
              <p>
                <span className="font-semibold text-neutral-800">
                  {DISTRIBUTOR_GUARANTEE.title}.
                </span>{' '}
                {DISTRIBUTOR_GUARANTEE.line} {DISTRIBUTOR_GUARANTEE.terms.join(' ')}
              </p>
              <p>{DISTRIBUTOR_PRICE_NOTES.next}</p>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="faq-heading"
          className="site-section border-t border-neutral-200 py-2xl"
        >
          <div className="site-container max-w-3xl">
            <h2 id="faq-heading" className={`${sectionTitle} mb-xl text-neutral-900`}>
              Questions distributors ask first
            </h2>
            <FaqAccordion items={DISTRIBUTOR_FAQS} />
          </div>
        </section>

        <section className="site-section border-t border-neutral-200 bg-neutral-100 py-2xl">
          <div className="site-container flex flex-col items-start justify-between gap-lg md:flex-row md:items-center">
            <div className="min-w-0 max-w-[42rem] flex-1">
              <h2 className="text-balance text-2xl font-bold tracking-tight text-neutral-900">
                {DISTRIBUTOR_CLOSING.title}
              </h2>
              <p className="mt-xs text-sm text-neutral-600">{DISTRIBUTOR_CLOSING.fit}</p>
            </div>
            <a href="#start" className={`w-full shrink-0 md:w-auto ${primaryButton}`}>
              {DISTRIBUTOR_CLOSING.cta}
            </a>
          </div>
        </section>
      </main>

      <LpFooter linkBase={SITE_URL} />
    </>
  );
}
