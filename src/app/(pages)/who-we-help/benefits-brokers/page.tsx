import NichePage from '@/components/pages/who-we-help/shared/NichePage';
import JsonLd from '@/components/seo/JsonLd';
import { BENEFITS_BROKERS_PAGE } from '@/constants/component/who-we-help-benefits-brokers-data';
import { seo } from '@/constants/seo';
import { faqPageJsonLd, pageJsonLdFromMeta } from '@/lib/seo/json-ld';

export const metadata = seo.whoWeHelpBenefitsBrokers;

export default function Page() {
  return (
    <>
      <JsonLd
        data={[
          ...pageJsonLdFromMeta(metadata),
          faqPageJsonLd(BENEFITS_BROKERS_PAGE.faqs.items, '/who-we-help/benefits-brokers'),
        ]}
      />
      <NichePage data={BENEFITS_BROKERS_PAGE} />
    </>
  );
}
