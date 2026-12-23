import { ArrowRight, Check, CircleCheck, ShieldCheck, Star } from 'lucide-react';
import Image from 'next/image';
import FaqAccordion from '@/components/pages/our-work/shared/FaqAccordion';
import {
  DISTRIBUTOR_CALL_STEPS,
  DISTRIBUTOR_CLIENT_VIDEOS,
  DISTRIBUTOR_CLOSING,
  DISTRIBUTOR_FAQS,
  DISTRIBUTOR_FIT,
  DISTRIBUTOR_GUARANTEE,
  DISTRIBUTOR_HERO,
  DISTRIBUTOR_INCLUDED,
  DISTRIBUTOR_ORDER_STEPS,
  DISTRIBUTOR_PRICE_NOTES,
  DISTRIBUTOR_PRICES,
  DISTRIBUTOR_PROOF,
  DISTRIBUTOR_PROOF_INTRO,
  DISTRIBUTOR_RESULT,
  DISTRIBUTOR_TESTIMONIALS,
  DISTRIBUTOR_TIMELINE,
  DISTRIBUTOR_TRUST,
  formatUsd,
} from '@/constants/component/lp-distributors-data';
import { SITE_NAME, SITE_URL } from '@/constants/site';
import LpFooter from '../LpFooter';
import ClientVideo from './ClientVideo';
import OrderDeskStart from './OrderDeskStart';
import RetypeCostCalculator from './RetypeCostCalculator';
import VslFrame from './VslFrame';

/* The /lp pages' own type and button styles, so this page reads as part of the same site. */
const sectionTitle = 'text-balance text-2xl font-bold tracking-tight text-neutral-900 md:text-3xl';
const sectionIntro = 'mt-sm max-w-3xl text-pretty text-sm leading-relaxed text-neutral-600';
const eyebrow = 'font-mono text-[10px] font-bold uppercase tracking-widest text-primary';
const primaryButton =
  'inline-flex min-h-12 items-center justify-center gap-xs rounded-sm bg-primary px-xl py-md text-sm font-bold text-neutral-50 shadow-md transition-colors hover:bg-primary-dark hover:text-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

function TrustRow({ className = '' }: { className?: string }) {
  return (
    <ul
      className={`flex flex-wrap gap-x-lg gap-y-xs ${className}`}
      aria-label="Ratings and track record"
    >
      {DISTRIBUTOR_TRUST.map((item) => (
        <li
          key={item.label}
          className="flex items-center gap-xs text-xs text-neutral-700 sm:text-sm"
        >
          <Star className="h-3.5 w-3.5 shrink-0 fill-primary text-primary" aria-hidden />
          {item.href ? (
            <a
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-neutral-700 underline decoration-neutral-300 underline-offset-2 hover:text-primary"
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

/** A named client and their number, first in the reviews section once a client approves it. */
function NamedResult({
  figure,
  figureLabel,
  quote,
  name,
  role,
}: NonNullable<typeof DISTRIBUTOR_RESULT>) {
  return (
    <figure className="mt-xl grid grid-cols-1 gap-lg rounded-xl bg-neutral-950 p-lg text-neutral-50 md:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] md:items-center md:p-xl">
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

/** Who said it, how long we worked together, and where the review is published. */
function Attribution({
  who,
  detail,
  source,
  href,
}: {
  who: string;
  detail?: string;
  source: string;
  href?: string;
}) {
  return (
    <figcaption className="mt-md text-xs leading-relaxed text-neutral-600">
      <span className="block font-semibold text-neutral-900">{who}</span>
      {detail ? <span>{detail}. </span> : null}
      <span className="inline-flex items-center gap-1">
        <Star className="h-3 w-3 fill-primary text-primary" aria-hidden />
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-neutral-700 underline decoration-neutral-300 underline-offset-2 hover:text-primary"
          >
            {source}
          </a>
        ) : (
          source
        )}
      </span>
    </figcaption>
  );
}

/**
 * /lp/distributors: one niche, one offer, one next step (HQ, 23 Dec 2026). Ad → this page → the
 * 90-second video → a short form → the calendar. US English throughout. Copy and draft prices live
 * in lp-distributors-data.ts.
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
        {/* Hero: the ad's promise, then the video. */}
        <section className="site-section border-b border-neutral-200 bg-linear-to-b from-neutral-50/80 via-neutral-50/80 to-neutral-100 pt-xl pb-2xl md:pt-2xl">
          {/* Phones: headline, then the video, then the guarantee and button. Wide screens: the
              video beside both halves of the pitch. */}
          <div className="site-container grid grid-cols-1 gap-lg lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-x-2xl lg:gap-y-md">
            <div className="flex flex-col gap-md lg:col-start-1 lg:row-start-1 lg:self-end">
              <p className="font-mono text-xs font-bold uppercase tracking-widest text-primary">
                {DISTRIBUTOR_HERO.eyebrow}
              </p>
              <h1 className="text-balance text-4xl font-black leading-tight tracking-tight text-neutral-900 md:text-5xl">
                {DISTRIBUTOR_HERO.h1}
              </h1>
              <p className="max-w-[40rem] text-pretty text-base leading-relaxed text-neutral-700 md:text-lg">
                {DISTRIBUTOR_HERO.subhead}
              </p>
            </div>
            <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
              <VslFrame />
            </div>
            <div className="flex flex-col gap-md lg:col-start-1 lg:row-start-2 lg:self-start">
              <p className="flex max-w-[40rem] items-start gap-sm rounded-md border border-primary/30 bg-primary/5 px-md py-sm text-sm font-semibold text-neutral-900 md:text-base">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
                {DISTRIBUTOR_HERO.guarantee}
              </p>
              <div className="flex flex-col gap-xs pt-xs">
                <a href="#start" className={`w-full sm:w-auto sm:self-start ${primaryButton}`}>
                  {DISTRIBUTOR_HERO.cta}
                  <ArrowRight size={14} aria-hidden />
                </a>
                <p className="max-w-[34rem] text-sm text-neutral-600">{DISTRIBUTOR_HERO.ctaNote}</p>
              </div>
              <TrustRow className="pt-xs" />
            </div>
          </div>
        </section>

        {/* #start: the form, then the calendar. Every "book" link on the page lands here. */}
        <section
          id="start"
          aria-labelledby="start-heading"
          className="site-section scroll-mt-20 border-b border-neutral-200 py-2xl"
        >
          <div className="site-container grid grid-cols-1 gap-xl lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-2xl">
            <div>
              <h2 id="start-heading" className={sectionTitle}>
                Get your free order-desk review
              </h2>
              <p className={`${sectionIntro} mb-lg`}>
                Two quick steps: tell us about your order desk, then pick a time.
              </p>
              <OrderDeskStart />
            </div>
            <aside className="lg:pt-2xl">
              <div className="rounded-xl border border-neutral-200 bg-neutral-100 p-lg">
                <h3 className="text-base font-bold text-neutral-900">What happens on the call</h3>
                <ol className="mt-md space-y-md">
                  {DISTRIBUTOR_CALL_STEPS.map((step, index) => (
                    <li key={step} className="flex gap-sm text-sm leading-relaxed text-neutral-700">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary font-mono text-xs font-bold text-neutral-50">
                        {index + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
                <p className="mt-lg border-t border-neutral-200 pt-md text-sm leading-relaxed text-neutral-700">
                  The review is free and you don’t have to buy anything. If we can’t help, we’ll say
                  so on the call.
                </p>
              </div>
              <figure className="mt-md rounded-xl border border-neutral-200 bg-neutral-50 p-lg">
                <blockquote className="text-pretty text-sm leading-relaxed text-neutral-800">
                  “{DISTRIBUTOR_TESTIMONIALS.nearForm.quote}”
                </blockquote>
                <Attribution
                  who={DISTRIBUTOR_TESTIMONIALS.nearForm.who}
                  source={DISTRIBUTOR_TESTIMONIALS.nearForm.source}
                />
              </figure>
            </aside>
          </div>
        </section>

        <section
          aria-labelledby="cost-heading"
          className="site-section border-b border-neutral-200 bg-neutral-100 py-2xl"
        >
          <div className="site-container">
            <p className={eyebrow}>Your numbers</p>
            <h2 id="cost-heading" className={`mt-sm ${sectionTitle}`}>
              What retyping costs you now
            </h2>
            <p className={`${sectionIntro} mb-xl`}>
              Move the sliders to match a normal day on your order desk.
            </p>
            <RetypeCostCalculator />
          </div>
        </section>

        <section
          aria-labelledby="flow-heading"
          className="site-section border-b border-neutral-200 py-2xl"
        >
          <div className="site-container">
            <p className={eyebrow}>The first automation</p>
            <h2 id="flow-heading" className={`mt-sm ${sectionTitle}`}>
              What happens to each order
            </h2>
            <ol className="mt-xl grid grid-cols-1 gap-md sm:grid-cols-2 lg:grid-cols-4">
              {DISTRIBUTOR_ORDER_STEPS.map((step, index) => (
                <li
                  key={step.title}
                  className="h-full rounded-xl border border-neutral-200 bg-neutral-50 p-lg shadow-sm"
                >
                  <p className="font-mono text-2xl font-black text-primary">{index + 1}</p>
                  <h3 className="mt-sm text-base font-bold text-neutral-900">{step.title}</h3>
                  <p className="mt-xs text-sm leading-relaxed text-neutral-600">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section
          id="offer"
          aria-labelledby="offer-heading"
          className="site-section scroll-mt-20 border-b border-neutral-200 bg-neutral-100 py-2xl"
        >
          <div className="site-container">
            <p className={eyebrow}>The offer</p>
            <h2 id="offer-heading" className={`mt-sm ${sectionTitle}`}>
              One automation, one fixed price
            </h2>
            <div className="mt-lg rounded-xl border border-neutral-200 bg-neutral-50 p-lg">
              <h3 className="text-base font-bold text-neutral-900">{DISTRIBUTOR_FIT.title}</h3>
              <ul className="mt-sm grid grid-cols-1 gap-sm md:grid-cols-3">
                {DISTRIBUTOR_FIT.good.map((item) => (
                  <li key={item} className="flex gap-sm text-sm leading-relaxed text-neutral-800">
                    <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
              <p className="mt-sm text-xs text-neutral-600">{DISTRIBUTOR_FIT.note}</p>
            </div>
            <div className="mt-lg grid grid-cols-1 gap-lg lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
              <div className="rounded-xl border border-primary/40 bg-neutral-50 p-lg shadow-sm md:p-xl">
                <p className="text-5xl font-black tracking-tight tabular-nums text-neutral-900">
                  {formatUsd(DISTRIBUTOR_PRICES.firstAutomation)}
                </p>
                <p className="mt-xs text-sm font-semibold text-neutral-800">
                  Fixed price. {DISTRIBUTOR_PRICE_NOTES.payment}
                </p>
                <p className="mt-xs text-sm text-neutral-600">{DISTRIBUTOR_PRICE_NOTES.anchor}</p>
                <ul className="mt-lg space-y-sm">
                  {DISTRIBUTOR_INCLUDED.map((item) => (
                    <li key={item} className="flex gap-sm text-sm leading-relaxed text-neutral-800">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
                <a href="#start" className={`mt-xl w-full ${primaryButton}`}>
                  {DISTRIBUTOR_HERO.cta}
                </a>
                <p className="mt-md text-xs leading-relaxed text-neutral-600">
                  {DISTRIBUTOR_PRICE_NOTES.next}
                </p>
              </div>
              <div className="flex flex-col justify-center rounded-xl bg-neutral-950 p-lg text-neutral-50 md:p-xl">
                <ShieldCheck className="h-8 w-8 text-primary-light" aria-hidden />
                <h3 className="mt-md text-xl font-bold text-neutral-50">
                  {DISTRIBUTOR_GUARANTEE.title}
                </h3>
                <p className="mt-sm text-pretty text-base leading-relaxed text-neutral-200">
                  {DISTRIBUTOR_GUARANTEE.line}
                </p>
                <ul className="mt-lg list-disc space-y-1 pl-md text-xs leading-relaxed text-neutral-400 marker:text-neutral-500">
                  {DISTRIBUTOR_GUARANTEE.terms.map((term) => (
                    <li key={term}>{term}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="reviews-heading"
          className="site-section border-b border-neutral-200 py-2xl"
        >
          <div className="site-container">
            <p className={eyebrow}>Client reviews</p>
            <h2 id="reviews-heading" className={`mt-sm ${sectionTitle}`}>
              What clients say after the build
            </h2>
            <p className={sectionIntro}>
              Three clients on camera, then reviews word for word as published. Upwork doesn’t show
              client names, so those are listed by project.
            </p>
            {DISTRIBUTOR_RESULT ? <NamedResult {...DISTRIBUTOR_RESULT} /> : null}
            <ul className="mt-xl grid grid-cols-1 gap-md md:grid-cols-3">
              {DISTRIBUTOR_CLIENT_VIDEOS.map((video) => (
                <li key={video.title}>
                  <ClientVideo {...video} />
                </li>
              ))}
            </ul>
            <figure className="mt-md rounded-xl border-l-4 border-primary bg-neutral-100 p-lg md:p-xl">
              <blockquote className="max-w-[60rem] text-pretty text-base leading-relaxed text-neutral-900 md:text-lg">
                “{DISTRIBUTOR_TESTIMONIALS.featured.quote}”
              </blockquote>
              <Attribution {...DISTRIBUTOR_TESTIMONIALS.featured} />
            </figure>
            <ul className="mt-md grid grid-cols-1 gap-md md:grid-cols-3">
              {DISTRIBUTOR_TESTIMONIALS.grid.map((item) => (
                <li key={item.who}>
                  <figure className="flex h-full flex-col rounded-xl border border-neutral-200 bg-neutral-50 p-lg shadow-sm">
                    <blockquote className="text-pretty text-sm leading-relaxed text-neutral-800">
                      “{item.quote}”
                    </blockquote>
                    <div className="mt-auto">
                      <Attribution {...item} />
                    </div>
                  </figure>
                </li>
              ))}
            </ul>
            <ul className="mt-md grid grid-cols-1 gap-md md:grid-cols-2">
              {DISTRIBUTOR_TESTIMONIALS.short.map((item) => (
                <li key={item.who}>
                  <figure className="h-full rounded-xl border border-neutral-200 bg-neutral-100 px-lg py-md">
                    <blockquote className="text-pretty text-sm leading-relaxed text-neutral-800">
                      “{item.quote}”
                    </blockquote>
                    <Attribution {...item} />
                  </figure>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section
          aria-labelledby="proof-heading"
          className="site-section border-b border-neutral-200 py-2xl"
        >
          <div className="site-container">
            <p className={eyebrow}>Track record</p>
            <h2 id="proof-heading" className={`mt-sm ${sectionTitle}`}>
              Order and stock systems we’ve built
            </h2>
            <p className={sectionIntro}>{DISTRIBUTOR_PROOF_INTRO}</p>
            <ul className="mt-xl grid grid-cols-1 gap-md sm:grid-cols-2 lg:grid-cols-3">
              {DISTRIBUTOR_PROOF.map((item) => (
                <li
                  key={item.client}
                  className="flex h-full flex-col rounded-xl border border-neutral-200 bg-neutral-50 p-lg shadow-sm"
                >
                  <p className={eyebrow}>{item.tag}</p>
                  <h3 className="mt-sm text-lg font-bold text-neutral-900">{item.client}</h3>
                  <p className="mt-xs text-sm leading-relaxed text-neutral-600">{item.body}</p>
                  {'href' in item ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener"
                      className="mt-auto pt-md text-sm font-semibold text-neutral-800 underline decoration-primary/40 underline-offset-2 hover:text-primary"
                    >
                      Read the case study
                    </a>
                  ) : null}
                </li>
              ))}
            </ul>
            <TrustRow className="mt-lg" />
          </div>
        </section>

        <section
          aria-labelledby="timeline-heading"
          className="site-section border-b border-neutral-200 bg-neutral-100 py-2xl"
        >
          <div className="site-container max-w-4xl">
            <h2 id="timeline-heading" className={sectionTitle}>
              Your 14 days
            </h2>
            <ol className="mt-xl divide-y divide-neutral-200 rounded-xl border border-neutral-200 bg-neutral-50 shadow-sm">
              {DISTRIBUTOR_TIMELINE.map((row) => (
                <li
                  key={row.when}
                  className="grid grid-cols-1 gap-xs p-md sm:grid-cols-[8rem_1fr] sm:gap-lg sm:p-lg"
                >
                  <p className="font-mono text-sm font-bold text-primary">{row.when}</p>
                  <p className="text-sm leading-relaxed text-neutral-700">{row.what}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section aria-labelledby="faq-heading" className="site-section py-2xl">
          <div className="site-container max-w-3xl">
            <h2
              id="faq-heading"
              className="text-balance text-2xl font-bold tracking-tight text-neutral-900"
            >
              Questions distributors ask first
            </h2>
            <p className="mt-sm mb-xl text-sm leading-relaxed text-neutral-600">
              Straight answers before you book.
            </p>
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
