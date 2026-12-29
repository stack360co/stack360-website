import ProductPage from '@/components/pages/products/ProductPage';
import JsonLd from '@/components/seo/JsonLd';
import { TIMELINKS_PAGE, TIMELINKS_URLS } from '@/constants/component/products-data';
import { seo } from '@/constants/seo';
import { pageJsonLdFromMeta, softwareApplicationJsonLd } from '@/lib/seo/json-ld';

export const metadata = seo.productsTimelinks;

const SOFTWARE = softwareApplicationJsonLd({
  path: TIMELINKS_PAGE.path,
  name: TIMELINKS_PAGE.name,
  url: TIMELINKS_URLS.site,
  description:
    'Time tracking software for teams that bill clients: a desktop app records hours, idle time and client projects, and a web dashboard turns them into reports by member, day, project or client.',
  category: 'BusinessApplication',
  operatingSystem: 'macOS, Windows, Linux',
  image: TIMELINKS_PAGE.screens.items[0]?.desktop.src,
});

/** TimeLinks, Stack360's time tracking software, under /products (HQ for Waris, 29 Dec 2026). */
export default function Page() {
  return (
    <>
      <JsonLd
        data={[
          ...pageJsonLdFromMeta(metadata, {
            about: SOFTWARE['@id'] as string,
            faqs: TIMELINKS_PAGE.faqs.items,
          }),
          SOFTWARE,
        ]}
      />
      <ProductPage data={TIMELINKS_PAGE} />
    </>
  );
}
