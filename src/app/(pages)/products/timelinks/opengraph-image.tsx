import { pageShareImage, SHARE_IMAGE_SIZE } from '@/lib/seo/share-image';

export const alt =
  'TimeLinks: time tracking software for teams that bill clients, a Stack360 product';
export const size = SHARE_IMAGE_SIZE;
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return pageShareImage({
    logo: {
      path: 'products/timelinks/timelinks-logo.svg',
      width: 460,
      height: 100,
      alt: 'TimeLinks',
    },
    line: 'Time tracking software for teams that bill clients, on macOS, Windows and Linux.',
    tag: 'A Stack360 product',
  });
}
