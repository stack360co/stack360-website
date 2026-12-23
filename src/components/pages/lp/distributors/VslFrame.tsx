import { AlertTriangle, Check, Mail, Play } from 'lucide-react';
import { DISTRIBUTOR_VIDEO } from '@/constants/component/lp-distributors-data';

/* Fictional customer, items and prices: what the automation does to one emailed PO. */
const PO_LINES = [
  { code: 'TP-2PLY-96', item: 'Toilet tissue 2-ply, 96 rolls', qty: '12 cs', price: '$48.60' },
  { code: 'CL-GLASS-1G', item: 'Glass cleaner, 1 gal', qty: '6 cs', price: '$31.75' },
  { code: 'BAG-4045-XH', item: 'Can liners 40–45 gal', qty: '20 cs', price: '$39.80' },
] as const;

const ORDER_LINES = [
  { sku: '10422', item: 'Toilet tissue 2-ply 96', note: 'Price matches', flag: false },
  { sku: '20817', item: 'Glass cleaner 1 gal', note: 'PO $31.75, price list $33.10', flag: true },
  { sku: '30455', item: 'Can liner 40–45 gal XH', note: 'Price matches', flag: false },
] as const;

/**
 * The 90-second video. Until it's recorded the frame shows its poster: an emailed PO turning into
 * a checked draft order, drawn in HTML so it stays sharp and scales with the frame (container
 * units). Once DISTRIBUTOR_VIDEO.src is set, the same frame plays the video with captions.
 */
export default function VslFrame() {
  const { src, captions, poster } = DISTRIBUTOR_VIDEO;

  if (src) {
    return (
      <div className="overflow-hidden rounded-xl border border-neutral-200 bg-neutral-950 shadow-lg">
        {/* biome-ignore lint/a11y/useMediaCaption: the captions track is added when the file exists */}
        <video
          className="aspect-video w-full"
          controls
          playsInline
          preload="metadata"
          poster={poster || undefined}
        >
          <source src={src} type="video/mp4" />
          {captions ? (
            <track kind="captions" src={captions} srcLang="en" label="English" default />
          ) : null}
        </video>
      </div>
    );
  }

  return (
    <figure className="@container relative aspect-video overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950 shadow-lg">
      <div className="absolute inset-0 grid grid-cols-[1fr_auto_1fr] items-center gap-[2.5cqw] px-[4cqw] pt-[3cqw] pb-[10cqw]">
        {/* The emailed PO */}
        <div className="rounded-[1.6cqw] bg-neutral-50 p-[2.4cqw] shadow-md">
          <p className="flex items-center gap-[1cqw] text-[1.9cqw] font-semibold text-neutral-500">
            <Mail className="h-[2.2cqw] w-[2.2cqw]" aria-hidden />
            PO 4471.pdf
          </p>
          <p className="mt-[0.6cqw] text-[2.2cqw] font-bold text-neutral-900">
            Bright Clean Facilities
          </p>
          <ul className="mt-[1.4cqw] space-y-[1cqw]">
            {PO_LINES.map((line) => (
              <li key={line.code} className="border-t border-neutral-200 pt-[0.8cqw]">
                <p className="font-mono text-[1.6cqw] text-neutral-500">{line.code}</p>
                <p className="flex justify-between gap-[1cqw] text-[1.8cqw] text-neutral-800">
                  <span className="truncate">{line.item}</span>
                  <span className="shrink-0 font-semibold">{line.price}</span>
                </p>
              </li>
            ))}
          </ul>
        </div>

        <span className="font-mono text-[3cqw] font-black text-primary" aria-hidden>
          →
        </span>

        {/* The checked draft order */}
        <div className="rounded-[1.6cqw] bg-neutral-50 p-[2.4cqw] shadow-md ring-[0.4cqw] ring-primary/70">
          <p className="text-[1.9cqw] font-semibold text-neutral-500">
            Draft sales order · QuickBooks
          </p>
          <p className="mt-[0.6cqw] text-[2.2cqw] font-bold text-neutral-900">
            Bright Clean Facilities
          </p>
          <ul className="mt-[1.4cqw] space-y-[1cqw]">
            {ORDER_LINES.map((line) => (
              <li key={line.sku} className="border-t border-neutral-200 pt-[0.8cqw]">
                <p className="flex justify-between gap-[1cqw] text-[1.8cqw] text-neutral-800">
                  <span className="truncate">
                    <span className="font-mono text-neutral-500">{line.sku}</span> {line.item}
                  </span>
                </p>
                <p
                  className={`flex items-center gap-[0.6cqw] text-[1.6cqw] font-semibold ${
                    line.flag ? 'text-primary-dark' : 'text-emerald-700'
                  }`}
                >
                  {line.flag ? (
                    <AlertTriangle className="h-[1.8cqw] w-[1.8cqw]" aria-hidden />
                  ) : (
                    <Check className="h-[1.8cqw] w-[1.8cqw]" aria-hidden />
                  )}
                  {line.note}
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-[1.4cqw] inline-flex rounded-[0.8cqw] bg-primary px-[1.6cqw] py-[0.6cqw] text-[1.7cqw] font-bold text-neutral-50">
            Approve
          </p>
        </div>
      </div>

      <figcaption className="absolute bottom-[3cqw] left-1/2 flex -translate-x-1/2 items-center gap-[1.4cqw] whitespace-nowrap rounded-full bg-neutral-950/85 py-[1cqw] pr-[2.4cqw] pl-[1.2cqw] text-[1.9cqw] font-semibold text-neutral-50 shadow-lg">
        <span className="flex h-[4.4cqw] w-[4.4cqw] items-center justify-center rounded-full bg-primary">
          <Play className="h-[2cqw] w-[2cqw] fill-neutral-50" aria-hidden />
        </span>
        How it works · 90-second video (being recorded)
      </figcaption>
    </figure>
  );
}
