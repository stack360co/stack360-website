'use client';

import { ArrowLeft, ArrowRight, Check, Clock, ListOrdered } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import {
  EASE_OUT_EXPO,
  fadeUp,
  motionVariants,
  staggerContainer,
} from '@/components/shared/motion/variants';
import type { BlogPost } from '@/constants/component/blog-posts-data';
import { MTD_KIT_OFFER } from '@/constants/mtd-kit';
import BlogVideo from './BlogVideo';

interface BlogArticleProps {
  post: BlogPost;
}

function formatDate(iso: string): string {
  const date = new Date(`${iso}T12:00:00`);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

const INLINE_LINK = /\[([^\]]+)\]\(((?:\/|https:\/\/)[^)\s]*)\)/g;

/** Renders [text](/path) as an internal link and [text](https://…) as a source link; the rest stays plain text. */
function RichText({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(INLINE_LINK)) {
    const index = match.index ?? 0;
    if (index > last) {
      parts.push(text.slice(last, index));
    }
    const className =
      'font-semibold text-primary underline decoration-primary/30 underline-offset-2 transition-colors hover:decoration-primary';
    parts.push(
      match[2].startsWith('/') ? (
        <Link key={`${match[2]}-${index}`} href={match[2]} className={className}>
          {match[1]}
        </Link>
      ) : (
        <a
          key={`${match[2]}-${index}`}
          href={match[2]}
          target="_blank"
          rel="noopener noreferrer"
          className={className}
        >
          {match[1]}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      )
    );
    last = index + match[0].length;
  }
  if (last < text.length) {
    parts.push(text.slice(last));
  }
  return <>{parts}</>;
}

/** The free MTD client-chasing kit, offered on the MTD articles. The form is on the ads page. */
function KitOffer() {
  return (
    <aside
      aria-labelledby="kit-offer-title"
      className="rounded-xl border border-primary/30 bg-primary/5 p-lg md:p-xl"
    >
      <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-primary">
        {MTD_KIT_OFFER.eyebrow}
      </p>
      <h2
        id="kit-offer-title"
        className="mt-sm text-balance text-xl font-bold tracking-tight text-neutral-900"
      >
        {MTD_KIT_OFFER.title}
      </h2>
      <p className="mt-sm max-w-[70ch] text-pretty text-base leading-relaxed text-neutral-600">
        {MTD_KIT_OFFER.intro}
      </p>
      <ul className="mt-md space-y-xs">
        {MTD_KIT_OFFER.includes.map((item) => (
          <li key={item} className="flex gap-sm text-sm leading-relaxed text-neutral-700">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
            {item}
          </li>
        ))}
      </ul>
      <Link
        href={MTD_KIT_OFFER.href}
        className="mt-lg inline-flex min-h-11 items-center justify-center gap-xs rounded-sm bg-primary px-lg py-sm text-sm font-bold text-neutral-50 shadow-md transition-colors hover:bg-primary-dark hover:text-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        {MTD_KIT_OFFER.label}
        <ArrowRight className="h-4 w-4" aria-hidden />
      </Link>
    </aside>
  );
}

export default function BlogArticle({ post }: BlogArticleProps) {
  const reduced = useReducedMotion();

  return (
    <article className="flex w-full flex-col">
      <header className="site-section border-b border-neutral-200 bg-linear-to-b from-neutral-50 via-neutral-50 to-neutral-100 py-2xl">
        <div className="site-container max-w-5xl">
          <motion.div
            variants={motionVariants(reduced, staggerContainer)}
            initial={false}
            animate="show"
            className="space-y-lg"
          >
            <motion.div variants={motionVariants(reduced, fadeUp)}>
              <Link
                href="/blog"
                className="inline-flex items-center gap-xs text-xs font-bold text-neutral-600 transition-colors hover:text-primary"
              >
                <ArrowLeft size={14} aria-hidden />
                Back to blog
              </Link>
            </motion.div>

            <motion.div variants={motionVariants(reduced, fadeUp)} className="space-y-md">
              <p className="font-mono text-xs font-bold uppercase tracking-widest text-primary">
                {post.category}
              </p>
              <h1 className="text-balance text-4xl font-black leading-tight tracking-tight text-neutral-900 md:text-5xl">
                {post.title}
              </h1>
              {post.author ? (
                <p className="text-sm text-neutral-600">
                  By{' '}
                  {post.author.url ? (
                    <a
                      href={post.author.url}
                      className="font-bold text-neutral-900 transition-colors hover:text-primary"
                    >
                      {post.author.name}
                    </a>
                  ) : (
                    <span className="font-bold text-neutral-900">{post.author.name}</span>
                  )}
                  , {post.author.role}
                  {post.reviewedBy ? ` · Reviewed by ${post.reviewedBy}` : null}
                </p>
              ) : null}
              <ul className="flex flex-wrap items-center gap-x-lg gap-y-sm font-mono text-xs text-neutral-500">
                <li>{formatDate(post.date)}</li>
                {post.updated ? <li>Updated {formatDate(post.updated)}</li> : null}
                <li className="inline-flex items-center gap-1">
                  <Clock size={12} aria-hidden />
                  {post.readTime} read
                </li>
                <li className="inline-flex items-center gap-1">
                  <ListOrdered size={12} aria-hidden />
                  {post.sections.length} sections
                </li>
              </ul>
            </motion.div>
          </motion.div>
        </div>
      </header>

      <div className="site-section py-2xl">
        <div className="site-container max-w-5xl">
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 16 }}
            animate={reduced ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
            className="space-y-2xl"
          >
            <p className="text-pretty text-lg leading-relaxed text-neutral-700">
              <RichText text={post.intro} />
            </p>

            {post.video ? <BlogVideo video={post.video} /> : null}

            <ol className="space-y-xl">
              {post.sections.map((section, index) => (
                <li key={section.heading} className="space-y-sm">
                  <h2 className="flex items-baseline gap-md text-balance text-xl font-bold tracking-tight text-neutral-900">
                    <span className="font-mono text-sm font-bold text-primary tabular-nums">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    {section.heading}
                  </h2>
                  {section.body.split('\n\n').map((paragraph) => (
                    <p
                      key={paragraph.slice(0, 48)}
                      className="max-w-[70ch] text-pretty text-base leading-relaxed text-neutral-600"
                    >
                      <RichText text={paragraph} />
                    </p>
                  ))}
                </li>
              ))}
            </ol>

            {post.kitOffer ? <KitOffer /> : null}

            <footer className="space-y-md border-t border-neutral-200 pt-xl">
              <h2 className="text-xl font-bold tracking-tight text-neutral-900">
                {post.conclusion.heading}
              </h2>
              {post.conclusion.paragraphs.map((paragraph) => (
                <p
                  key={paragraph.slice(0, 48)}
                  className="max-w-[70ch] text-pretty text-base leading-relaxed text-neutral-600"
                >
                  <RichText text={paragraph} />
                </p>
              ))}
              {post.related && post.related.length > 0 ? (
                <nav aria-label="Related pages" className="pt-sm">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                    Related
                  </p>
                  <ul className="mt-sm flex flex-wrap gap-sm">
                    {post.related.map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          className="inline-flex rounded-md border border-neutral-200 bg-neutral-50 px-md py-sm text-sm font-semibold text-neutral-800 transition-colors hover:border-primary/30 hover:text-primary"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              ) : null}
            </footer>
          </motion.div>
        </div>
      </div>
    </article>
  );
}
