import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { SITE_NAME } from '@/constants/site';

/** The link preview size every page uses (app/opengraph-image.tsx). */
export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 };

const COLORS = {
  paper: '#f6f0ed',
  white: '#ffffff',
  ink: '#1a1a1a',
  quiet: '#5d5d5d',
  primary: '#e77725',
  primaryTint: '#efc59c',
  primarySoft: 'rgba(231, 119, 37, 0.14)',
} as const;

/** A file from /public as a data URI. SVG keeps logos transparent on the gradient. */
async function dataUri(publicPath: string): Promise<string> {
  const bytes = await readFile(join(process.cwd(), 'public', publicPath));
  const type = publicPath.endsWith('.svg') ? 'image/svg+xml' : 'image/png';
  return `data:${type};base64,${bytes.toString('base64')}`;
}

/**
 * A page's own link preview in the site's share-image style (the same colours as
 * app/opengraph-image.tsx): the Stack360 mark at the top, then the page's heading, or a product's
 * logo, and one line under it. Used by the route-level opengraph-image files, which Next prefers
 * to the images set in a page's metadata.
 */
export async function pageShareImage({
  heading,
  logo,
  line,
  tag,
}: {
  /** Big text. Leave out when a logo takes its place. */
  heading?: string;
  /** An SVG or PNG in /public, drawn at the given size in place of the heading. */
  logo?: { path: string; width: number; height: number; alt: string };
  line: string;
  /** A short label under the line, e.g. "A Stack360 product". */
  tag?: string;
}): Promise<ImageResponse> {
  const [iconSrc, wordmarkSrc, logoSrc] = await Promise.all([
    dataUri('stack360-icon.png'),
    dataUri('stack360-text.svg'),
    logo ? dataUri(logo.path) : Promise.resolve(undefined),
  ]);

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '64px 80px',
        background: `linear-gradient(145deg, ${COLORS.paper} 0%, ${COLORS.white} 52%, ${COLORS.primaryTint} 100%)`,
        fontFamily: 'system-ui, -apple-system, sans-serif',
        position: 'relative',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: -90,
          right: -70,
          width: 420,
          height: 420,
          borderRadius: 999,
          background: COLORS.primarySoft,
          display: 'flex',
        }}
      />

      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        {/* biome-ignore lint/performance/noImgElement: next/og ImageResponse needs a plain img */}
        <img src={iconSrc} width={64} height={64} alt="" style={{ borderRadius: 14 }} />
        {/* biome-ignore lint/performance/noImgElement: next/og ImageResponse needs a plain img */}
        <img src={wordmarkSrc} width={214} height={40} alt={SITE_NAME} />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 960 }}>
        {logo && logoSrc ? (
          // biome-ignore lint/performance/noImgElement: next/og ImageResponse needs a plain img
          <img src={logoSrc} width={logo.width} height={logo.height} alt={logo.alt} />
        ) : (
          <div
            style={{
              color: COLORS.ink,
              fontSize: 76,
              fontWeight: 800,
              letterSpacing: -2,
              lineHeight: 1.05,
            }}
          >
            {heading}
          </div>
        )}
        <div style={{ color: COLORS.quiet, fontSize: 36, fontWeight: 500, lineHeight: 1.3 }}>
          {line}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div
          style={{
            height: 4,
            width: 72,
            borderRadius: 2,
            background: COLORS.primary,
            display: 'flex',
          }}
        />
        {tag ? (
          <div style={{ color: COLORS.quiet, fontSize: 24, fontWeight: 600 }}>{tag}</div>
        ) : null}
      </div>
    </div>,
    { ...SHARE_IMAGE_SIZE }
  );
}
