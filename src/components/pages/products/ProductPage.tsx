import { ArrowUpRight, Check } from 'lucide-react';
import Image, { getImageProps } from 'next/image';
import Link from 'next/link';
import FaqAccordion from '@/components/pages/our-work/shared/FaqAccordion';
import MotionCard from '@/components/shared/motion/MotionCard';
import MotionSection from '@/components/shared/motion/MotionSection';
import { MotionStagger, MotionStaggerItem } from '@/components/shared/motion/MotionStagger';
import PageClosingCta from '@/components/shared/PageClosingCta';
import PageHero from '@/components/shared/PageHero';
import RelatedServices from '@/components/shared/RelatedServices';
import type { ProductPageData, ProductScreenshot } from '@/constants/component/products-data';

const sectionTitle = 'text-balance text-2xl font-bold tracking-tight text-neutral-900';
const sectionIntro = 'mt-sm text-sm leading-relaxed text-neutral-600';
const primaryButton =
  'inline-flex min-h-11 items-center justify-center gap-xs rounded-sm bg-primary px-lg py-sm text-sm font-bold text-neutral-50 transition-colors hover:bg-primary-dark hover:text-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
const secondaryButton =
  'inline-flex min-h-11 items-center justify-center gap-xs rounded-sm border border-neutral-300 bg-neutral-50 px-lg py-sm text-sm font-bold text-neutral-800 transition-colors hover:border-neutral-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

/**
 * Desktop pictures sit in 8 of 12 columns from 1280 px, and full width below that. A wide picture
 * takes all 12 columns, and below 1024 px shows its phone capture, centred at up to 28rem, because
 * shrunk to a tablet's width its text would be too small to read.
 */
const PICTURES = {
  normal: {
    from: '(min-width: 640px)',
    desktopSizes: '(min-width: 1280px) 62vw, calc(100vw - 4rem)',
    phoneSizes: 'calc(100vw - 3rem)',
    imgClass: 'h-auto w-full rounded-lg',
  },
  wide: {
    from: '(min-width: 1024px)',
    desktopSizes: '(min-width: 1440px) 84rem, calc(100vw - 4rem)',
    phoneSizes: '(min-width: 640px) 28rem, calc(100vw - 3rem)',
    imgClass: 'mx-auto h-auto w-full max-w-[28rem] rounded-lg lg:max-w-none',
  },
} as const;

/**
 * An example view: the phone capture on narrow screens, where the desktop one would be too small
 * to read, and the desktop capture from there up.
 */
function ExamplePicture({ shot }: { shot: ProductScreenshot }) {
  const layout = shot.wide ? PICTURES.wide : PICTURES.normal;
  const {
    props: { srcSet: desktopSrcSet, width: desktopWidth, height: desktopHeight },
  } = getImageProps({ alt: shot.alt, sizes: layout.desktopSizes, ...shot.desktop });
  const {
    props: { srcSet: phoneSrcSet, ...img },
  } = getImageProps({ alt: shot.alt, sizes: layout.phoneSizes, ...shot.phone });

  return (
    <picture>
      <source
        media={layout.from}
        srcSet={desktopSrcSet}
        sizes={layout.desktopSizes}
        width={desktopWidth}
        height={desktopHeight}
      />
      <img {...img} srcSet={phoneSrcSet} alt={shot.alt} className={layout.imgClass} />
    </picture>
  );
}

/**
 * One of Stack360's own products (/products/<slug>), built from the site's shared sections: the
 * page hero, fact cards like the section hubs', feature cards like the niche pages', the FAQ and
 * the closing call to action. Links to the product's own site are plain links.
 */
export default function ProductPage({ data }: { data: ProductPageData }) {
  const { hero, glance, screens, features, audiences, maker, faqs, related, cta } = data;

  return (
    <div className="flex w-full flex-col">
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        highlight={hero.highlight}
        description={hero.description}
        cta={hero.primary}
      />

      <MotionSection className="border-b border-neutral-200 py-2xl">
        <div className="site-container grid grid-cols-1 gap-xl lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Image
              src={data.logo.src}
              width={data.logo.width}
              height={data.logo.height}
              alt={data.name}
              className="h-7 w-auto"
            />
            <h2 className={`mt-lg ${sectionTitle}`}>{glance.title}</h2>
            <p className={`${sectionIntro} max-w-prose`}>{glance.intro}</p>
            <div className="mt-lg flex flex-col gap-sm sm:flex-row sm:flex-wrap">
              {glance.actions.map((action, index) => (
                <a
                  key={action.href}
                  href={action.href}
                  className={index === 0 ? primaryButton : secondaryButton}
                >
                  {action.label}
                </a>
              ))}
            </div>
            <p className="mt-md max-w-prose text-xs leading-relaxed text-neutral-600">
              {glance.note.text}{' '}
              <a
                href={glance.note.link.href}
                className="font-semibold text-primary underline underline-offset-2 hover:text-primary-dark"
              >
                {glance.note.link.label}
              </a>
              .
            </p>
          </div>
          <MotionStagger className="grid grid-cols-2 gap-sm self-start sm:gap-md lg:col-span-7">
            {glance.items.map((item) => (
              <MotionStaggerItem key={item.label}>
                <div className="h-full rounded-lg border border-neutral-200 bg-neutral-50 p-md sm:p-lg">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                    {item.label}
                  </p>
                  <p className="mt-xs text-base font-black tracking-tight text-neutral-900 sm:text-lg">
                    {item.value}
                  </p>
                </div>
              </MotionStaggerItem>
            ))}
          </MotionStagger>
        </div>
      </MotionSection>

      <MotionSection className="py-2xl">
        <div className="site-container">
          <div className="mb-xl max-w-3xl">
            <h2 className={sectionTitle}>{screens.title}</h2>
            <p className={sectionIntro}>{screens.intro}</p>
          </div>
          <div className="flex flex-col gap-2xl">
            {screens.items.map((shot, index) => (
              <div
                key={shot.title}
                className="grid grid-cols-1 items-center gap-md xl:grid-cols-12 xl:gap-xl"
              >
                <div
                  className={
                    shot.wide
                      ? 'xl:col-span-12'
                      : `xl:col-span-4 ${index % 2 === 1 ? 'xl:order-2' : ''}`
                  }
                >
                  <h3 className="text-lg font-bold tracking-tight text-neutral-900">
                    {shot.title}
                  </h3>
                  <p className={`${sectionIntro} max-w-prose`}>{shot.description}</p>
                </div>
                <figure
                  className={`rounded-xl border border-neutral-200 bg-neutral-100 p-xs sm:p-md ${
                    shot.wide ? 'xl:col-span-12' : 'xl:col-span-8'
                  }`}
                >
                  <ExamplePicture shot={shot} />
                  <figcaption className="mt-sm px-xs text-xs text-neutral-600">
                    {shot.caption}
                  </figcaption>
                </figure>
              </div>
            ))}
          </div>
        </div>
      </MotionSection>

      <MotionSection className="border-t border-neutral-200 bg-neutral-100/50 py-2xl">
        <div className="site-container">
          <div className="mb-xl max-w-3xl">
            <h2 className={sectionTitle}>{features.title}</h2>
            <p className={sectionIntro}>{features.intro}</p>
          </div>
          <MotionStagger className="grid grid-cols-1 gap-md sm:grid-cols-2 lg:grid-cols-4">
            {features.items.map((feature) => (
              <MotionStaggerItem key={feature.title}>
                <MotionCard className="h-full rounded-lg border border-neutral-200 bg-neutral-50 p-lg">
                  <Check className="h-5 w-5 text-primary" aria-hidden />
                  <h3 className="mt-sm text-base font-bold text-neutral-900">{feature.title}</h3>
                  <p className="mt-sm text-sm leading-relaxed text-neutral-600">
                    {feature.description}
                  </p>
                </MotionCard>
              </MotionStaggerItem>
            ))}
          </MotionStagger>
        </div>
      </MotionSection>

      <MotionSection className="border-t border-neutral-200 py-2xl">
        <div className="site-container">
          <div className="mb-xl max-w-3xl">
            <h2 className={sectionTitle}>{audiences.title}</h2>
            <p className={sectionIntro}>{audiences.intro}</p>
          </div>
          <MotionStagger className="grid grid-cols-1 gap-md sm:grid-cols-3">
            {audiences.items.map((audience) => (
              <MotionStaggerItem key={audience.title}>
                <div className="h-full rounded-lg border border-neutral-200 bg-neutral-50 p-lg">
                  <h3 className="text-base font-bold text-neutral-900">{audience.title}</h3>
                  <p className="mt-sm text-sm leading-relaxed text-neutral-600">
                    {audience.description}
                  </p>
                </div>
              </MotionStaggerItem>
            ))}
          </MotionStagger>
          <p className="mt-lg text-sm text-neutral-600">{audiences.note}</p>
        </div>
      </MotionSection>

      <MotionSection className="border-t border-neutral-200 bg-neutral-100/50 py-2xl">
        <div className="site-container max-w-3xl">
          <h2 className={sectionTitle}>{maker.title}</h2>
          {maker.paragraphs.map((paragraph) => (
            <p key={paragraph} className={sectionIntro}>
              {paragraph}
            </p>
          ))}
          <Link
            href={maker.link.href}
            className="group mt-lg inline-flex items-center gap-xs text-sm font-bold text-primary transition-colors hover:text-primary-dark"
          >
            {maker.link.label}
            <ArrowUpRight
              size={14}
              aria-hidden
              className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>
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
