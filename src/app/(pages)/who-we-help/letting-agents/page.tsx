import NichePage from '@/components/pages/who-we-help/shared/NichePage';
import JsonLd from '@/components/seo/JsonLd';
import { LETTING_AGENTS_PAGE } from '@/constants/component/who-we-help-letting-agents-data';
import { seo } from '@/constants/seo';
import { faqPageJsonLd, pageJsonLdFromMeta } from '@/lib/seo/json-ld';

export const metadata = seo.whoWeHelpLettingAgents;

export default function Page() {
  return (
    <>
      <JsonLd
        data={[
          ...pageJsonLdFromMeta(metadata),
          faqPageJsonLd(LETTING_AGENTS_PAGE.faqs.items, '/who-we-help/letting-agents'),
        ]}
      />
      <NichePage data={LETTING_AGENTS_PAGE} />
    </>
  );
}
