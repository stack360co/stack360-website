/**
 * Class lists the distributors page and its client parts share.
 *
 * Buttons carry near-black text on the orange: white on #e77725 is 2.97:1 and fails WCAG AA, ink
 * is 6:1. Waris chose this for the distributors page only on 24 Dec 2026; the rest of stack360.co
 * keeps white on orange for now.
 */
export const primaryButton =
  'inline-flex min-h-12 items-center justify-center gap-xs rounded-sm bg-primary px-lg py-md text-sm font-bold text-neutral-950 shadow-md transition-colors hover:bg-primary-dark hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-950 sm:px-xl md:text-base';

/** Section headings at the brand's headline size (DESIGN.md: 900, clamp 2.25–3rem, 1.05). */
export const sectionTitle =
  'text-balance text-[clamp(2.25rem,4vw,3rem)] font-black leading-[1.05] tracking-tight';
