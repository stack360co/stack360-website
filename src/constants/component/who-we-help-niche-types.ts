import type { CapabilitySlug } from '@/constants/component/what-we-build-data';

/**
 * The shape of a /who-we-help niche page (letting agents, benefits brokers), rendered by
 * components/pages/who-we-help/shared/NichePage. The accounting page predates it and keeps its own.
 */
export interface NicheLink {
  label: string;
  href: string;
}

export interface NichePageData {
  hero: {
    eyebrow: string;
    title: string;
    highlight: string;
    description: string;
    cta: NicheLink;
  };
  jobs: {
    title: string;
    intro: string;
    items: readonly { title: string; description: string }[];
  };
  /** The dated rules section: a table of dates with sources, and what we automate around them. */
  rules: {
    id: string;
    eyebrow: string;
    title: string;
    intro: string;
    tableTitle: string;
    /** Each date above its description, for rows whose descriptions are too long to sit beside it. */
    stacked?: boolean;
    rows: readonly { label: string; value: string }[];
    sources: readonly NicheLink[];
    buildTitle: string;
    build: readonly string[];
    note: string;
  };
  proof: {
    title: string;
    intro: string;
    items: readonly {
      client: string;
      context: string;
      metric: string;
      metricLabel: string;
      description: string;
    }[];
  };
  faqs: {
    title: string;
    intro: string;
    items: readonly { id: string; question: string; answer: string }[];
  };
  related: {
    title: string;
    intro: string;
    services: readonly CapabilitySlug[];
  };
  cta: {
    title: string;
    description: string;
    primary: NicheLink;
    secondary?: NicheLink;
  };
}
