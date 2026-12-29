import JsonLd from '@/components/seo/JsonLd';
import SectionHub from '@/components/shared/SectionHub';
import { PRODUCTS_HUB, TIMELINKS_PAGE } from '@/constants/component/products-data';
import { seo } from '@/constants/seo';
import { SITE_URL } from '@/constants/site';
import { pageJsonLdFromMeta } from '@/lib/seo/json-ld';

export const metadata = seo.products;

/** Stack360's own products. TimeLinks is the only one so far (HQ for Waris, 29 Dec 2026). */
export default function Page() {
  return (
    <>
      <JsonLd
        data={[
          ...pageJsonLdFromMeta(metadata, { type: 'CollectionPage' }),
          {
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            '@id': `${SITE_URL}/products#list`,
            name: 'Stack360 products',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: TIMELINKS_PAGE.name,
                url: `${SITE_URL}${TIMELINKS_PAGE.path}`,
              },
            ],
          },
        ]}
      />
      <SectionHub {...PRODUCTS_HUB} />
    </>
  );
}
