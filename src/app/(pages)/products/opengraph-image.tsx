import { pageShareImage, SHARE_IMAGE_SIZE } from '@/lib/seo/share-image';

export const alt = 'Stack360 products: software we make and run ourselves';
export const size = SHARE_IMAGE_SIZE;
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return pageShareImage({
    heading: 'Our products',
    line: 'Software Stack360 builds, runs and sells under its own name.',
    tag: 'stack360.co/products',
  });
}
