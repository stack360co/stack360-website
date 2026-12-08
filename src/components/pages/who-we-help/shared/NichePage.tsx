import { Check } from 'lucide-react';
import FaqAccordion from '@/components/pages/our-work/shared/FaqAccordion';
import MotionCard from '@/components/shared/motion/MotionCard';
import MotionSection from '@/components/shared/motion/MotionSection';
import { MotionStagger, MotionStaggerItem } from '@/components/shared/motion/MotionStagger';
import PageClosingCta from '@/components/shared/PageClosingCta';
import PageHero from '@/components/shared/PageHero';
import RelatedServices from '@/components/shared/RelatedServices';
import type { NichePageData } from '@/constants/component/who-we-help-niche-types';

const sectionTitle = 'text-balance text-2xl font-bold tracking-tight text-neutral-900';
const eyebrow = 'font-mono text-[10px] font-bold uppercase tracking-widest text-primary';

/** A /who-we-help niche page, laid out like the accounting page: jobs, dated rules, proof, FAQ. */
export default function NichePage({ data }: { data: NichePageData }) {
  const { hero, jobs, rules, proof, faqs, related, cta } = data;
  const proofColumns = proof.items.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3';

  return (
    <div className="flex w-full flex-col">
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        highlight={hero.highlight}
        description={hero.description}
        cta={hero.cta}
      />

      <MotionSection className="py-2xl">
        <div className="site-container">
          <MotionStagger className="mb-xl max-w-3xl">
            <MotionStaggerItem>
              <h2 className={sectionTitle}>{jobs.title}</h2>
            </MotionStaggerItem>
            <MotionStaggerItem>
              <p className="mt-sm text-sm leading-relaxed text-neutral-600">{jobs.intro}</p>
            </MotionStaggerItem>
          </MotionStagger>
          <MotionStagger className="grid grid-cols-1 gap-md sm:grid-cols-2 lg:grid-cols-3">
            {jobs.items.map((job) => (
              <MotionStaggerItem key={job.title}>
                <MotionCard className="h-full rounded-lg border border-neutral-200 bg-neutral-50 p-lg">
                  <Check className="h-5 w-5 text-primary" aria-hidden />
                  <h3 className="mt-sm text-base font-bold text-neutral-900">{job.title}</h3>
                  <p className="mt-sm text-sm leading-relaxed text-neutral-600">
                    {job.description}
                  </p>
                </MotionCard>
              </MotionStaggerItem>
            ))}
          </MotionStagger>
        </div>
      </MotionSection>

      <MotionSection
        id={rules.id}
        className="scroll-mt-24 border-t border-neutral-200 bg-neutral-100/50 py-2xl"
      >
        <div className="site-container">
          <MotionStagger className="max-w-3xl">
            <MotionStaggerItem>
              <p className={eyebrow}>{rules.eyebrow}</p>
            </MotionStaggerItem>
            <MotionStaggerItem>
              <h2 className={`mt-sm ${sectionTitle}`}>{rules.title}</h2>
            </MotionStaggerItem>
            <MotionStaggerItem>
              <p className="mt-sm text-sm leading-relaxed text-neutral-600">{rules.intro}</p>
            </MotionStaggerItem>
          </MotionStagger>
          <div className="mt-xl grid grid-cols-1 gap-md lg:grid-cols-2">
            <MotionCard className="rounded-xl border border-neutral-200 bg-neutral-50 p-lg md:p-xl">
              <h3 className="text-lg font-bold text-neutral-900">{rules.tableTitle}</h3>
              <dl className="mt-sm divide-y divide-neutral-200 text-sm">
                {rules.rows.map((row) => (
                  <div
                    key={row.label}
                    className={
                      rules.stacked
                        ? 'grid grid-cols-1 gap-y-0.5 py-sm'
                        : 'grid grid-cols-1 gap-y-0.5 py-sm sm:grid-cols-[1fr_auto] sm:items-baseline sm:gap-x-md'
                    }
                  >
                    <dt className="font-semibold text-neutral-900">{row.label}</dt>
                    <dd className="text-neutral-700">{row.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-md text-xs leading-relaxed text-neutral-600">
                {rules.sources.length > 1 ? 'Sources: ' : 'Source: '}
                {rules.sources.map((source, index) => (
                  <span key={source.href}>
                    {index > 0 ? '; ' : null}
                    <a
                      href={source.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-2 hover:text-primary"
                    >
                      {source.label}
                    </a>
                  </span>
                ))}
              </p>
            </MotionCard>
            <MotionCard className="rounded-xl border-2 border-primary/40 bg-neutral-50 p-lg md:p-xl">
              <h3 className="text-lg font-bold text-neutral-900">{rules.buildTitle}</h3>
              <ul className="mt-md space-y-sm">
                {rules.build.map((item) => (
                  <li key={item} className="flex items-start gap-sm text-sm text-neutral-800">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
              <p className="mt-md text-sm leading-relaxed text-neutral-600">{rules.note}</p>
            </MotionCard>
          </div>
        </div>
      </MotionSection>

      <MotionSection id="proof" className="scroll-mt-24 border-t border-neutral-200 py-2xl">
        <div className="site-container">
          <MotionStagger className="max-w-3xl">
            <MotionStaggerItem>
              <h2 className={sectionTitle}>{proof.title}</h2>
            </MotionStaggerItem>
            <MotionStaggerItem>
              <p className="mt-sm text-sm leading-relaxed text-neutral-600">{proof.intro}</p>
            </MotionStaggerItem>
          </MotionStagger>
          <MotionStagger className={`mt-xl grid grid-cols-1 gap-md sm:grid-cols-2 ${proofColumns}`}>
            {proof.items.map((item) => (
              <MotionStaggerItem key={item.client}>
                <MotionCard className="flex h-full flex-col rounded-xl border border-neutral-200 bg-neutral-50 p-lg">
                  <p className="font-mono text-2xl font-black text-primary">{item.metric}</p>
                  <p className="mt-xs font-mono text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                    {item.metricLabel}
                  </p>
                  <h3 className="mt-lg text-lg font-bold text-neutral-900">{item.client}</h3>
                  <p className="text-xs text-neutral-500">{item.context}</p>
                  <p className="mt-sm text-sm leading-relaxed text-neutral-600">
                    {item.description}
                  </p>
                </MotionCard>
              </MotionStaggerItem>
            ))}
          </MotionStagger>
        </div>
      </MotionSection>

      <MotionSection className="border-t border-neutral-200 py-2xl">
        <div className="site-container max-w-3xl">
          <h2 className={sectionTitle}>{faqs.title}</h2>
          <p className="mt-sm mb-xl text-sm leading-relaxed text-neutral-600">{faqs.intro}</p>
          <FaqAccordion items={faqs.items} />
        </div>
      </MotionSection>

      <RelatedServices title={related.title} intro={related.intro} services={related.services} />

      <PageClosingCta {...cta} />
    </div>
  );
}
