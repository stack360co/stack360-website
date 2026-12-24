import { AlertTriangle, ArrowRight, Check, Mail } from 'lucide-react';
import { DISTRIBUTOR_VIDEO } from '@/constants/component/lp-distributors-data';
import VslPlayer from './VslPlayer';

/* Fictional customer, items and prices: what the automation does to one emailed PO. */
const PO_LINES = [
  { code: 'TP-2PLY-96', item: 'Toilet tissue 2-ply, 96 rolls', price: '$48.60' },
  { code: 'CL-GLASS-1G', item: 'Glass cleaner, 1 gal', price: '$31.75' },
  { code: 'BAG-4045-XH', item: 'Can liners 40–45 gal', price: '$39.80' },
] as const;

const ORDER_LINES = [
  { sku: '10422', item: 'Toilet tissue 2-ply 96', note: 'Price matches', flag: false },
  { sku: '20817', item: 'Glass cleaner 1 gal', note: 'PO $31.75, price list $33.10', flag: true },
  { sku: '30455', item: 'Can liner 40–45 gal XH', note: 'Price matches', flag: false },
] as const;

/**
 * The video's cover: an emailed PO and the checked draft order it becomes, with the one price that
 * doesn't match the price list flagged. It replaced the poster image on 24 Dec 2026, so a visitor
 * sees the product before pressing play, and it is drawn in HTML, so it is sharp and costs no
 * download. Sizes are container units: the frame is square on phones and 16:9 from md, and on
 * phones only the draft order's lines are drawn (no PO card, no Approve row), so the play button
 * clears them.
 */
function VslCover() {
  return (
    <div
      aria-hidden
      className="@container absolute inset-0 overflow-hidden bg-neutral-950 text-left"
      style={{
        backgroundImage:
          'linear-gradient(to right, rgb(255 255 255 / 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgb(255 255 255 / 0.05) 1px, transparent 1px)',
        backgroundSize: '8cqw 8cqw',
      }}
    >
      {/* Phones: the email the order came in. */}
      <p className="absolute top-[6cqw] left-[6cqw] flex -rotate-2 items-center gap-[1.6cqw] rounded-full bg-neutral-50 py-[1.6cqw] pr-[3.4cqw] pl-[2.6cqw] text-[3.4cqw] font-semibold text-neutral-800 shadow-lg md:hidden">
        <Mail className="h-[3.6cqw] w-[3.6cqw] text-neutral-500" />
        PO 4471.pdf
        <span className="font-normal text-neutral-500">from Bright Clean</span>
      </p>

      {/* From md: the emailed PO itself. */}
      <div className="absolute top-[9cqw] left-[6cqw] hidden w-[35cqw] -rotate-2 rounded-[1.2cqw] bg-neutral-50 p-[2.2cqw] shadow-xl md:block">
        <p className="flex items-center gap-[0.8cqw] text-[1.45cqw] font-medium text-neutral-500">
          <Mail className="h-[1.6cqw] w-[1.6cqw]" />
          PO 4471.pdf
        </p>
        <p className="mt-[0.4cqw] text-[1.9cqw] font-bold text-neutral-900">
          Bright Clean Facilities
        </p>
        <ul className="mt-[1.2cqw]">
          {PO_LINES.map((line) => (
            <li key={line.code} className="border-t border-neutral-200 py-[0.8cqw]">
              <p className="font-mono text-[1.35cqw] text-neutral-500">{line.code}</p>
              <p className="flex justify-between gap-[1cqw] text-[1.55cqw] text-neutral-800">
                <span className="truncate">{line.item}</span>
                <span className="shrink-0 font-semibold tabular-nums">{line.price}</span>
              </p>
            </li>
          ))}
        </ul>
      </div>

      <p className="absolute top-[20cqw] left-[43cqw] hidden w-[9cqw] flex-col items-center gap-[0.6cqw] text-center text-[1.2cqw] leading-tight font-medium text-neutral-400 md:flex">
        <ArrowRight className="h-[3.4cqw] w-[3.4cqw] text-primary" strokeWidth={2.5} />
        Checked against your price list
      </p>

      {/* The checked draft order. */}
      <div className="absolute top-[18cqw] right-[6cqw] left-[6cqw] rounded-[2.2cqw] bg-neutral-50 p-[3.6cqw] shadow-xl ring-[0.8cqw] ring-primary md:top-[7cqw] md:left-auto md:w-[42cqw] md:rounded-[1.2cqw] md:p-[2.2cqw] md:ring-[0.35cqw]">
        <p className="text-[3.2cqw] font-medium text-neutral-500 md:text-[1.45cqw]">
          Draft order · QuickBooks
        </p>
        <p className="mt-[0.6cqw] text-[3.9cqw] font-bold text-neutral-900 md:mt-[0.4cqw] md:text-[1.9cqw]">
          Bright Clean Facilities
        </p>
        <ul className="mt-[2cqw] md:mt-[1.2cqw]">
          {ORDER_LINES.map((line) => (
            <li
              key={line.sku}
              className={`-mx-[3.6cqw] border-t border-neutral-200 px-[3.6cqw] py-[1.4cqw] md:-mx-[2.2cqw] md:px-[2.2cqw] md:py-[0.8cqw] ${
                line.flag ? 'bg-primary/10' : ''
              }`}
            >
              <p className="truncate text-[3.3cqw] text-neutral-800 md:text-[1.55cqw]">
                <span className="font-mono text-neutral-500">{line.sku}</span> {line.item}
              </p>
              <p
                className={`mt-[0.3cqw] flex items-center gap-[1cqw] text-[3cqw] font-semibold md:gap-[0.6cqw] md:text-[1.4cqw] ${
                  line.flag ? 'text-neutral-900' : 'text-neutral-600'
                }`}
              >
                {line.flag ? (
                  <AlertTriangle className="h-[3.2cqw] w-[3.2cqw] text-primary-dark md:h-[1.6cqw] md:w-[1.6cqw]" />
                ) : (
                  <Check className="h-[3.2cqw] w-[3.2cqw] text-neutral-500 md:h-[1.6cqw] md:w-[1.6cqw]" />
                )}
                {line.note}
              </p>
            </li>
          ))}
        </ul>
        <div className="mt-[1.2cqw] hidden items-center justify-between gap-[1cqw] md:flex">
          <span className="text-[3cqw] font-medium text-neutral-600 md:text-[1.4cqw]">
            1 line to check
          </span>
          <span className="rounded-[1cqw] bg-primary px-[3cqw] py-[1.2cqw] text-[3.2cqw] font-bold text-neutral-950 md:rounded-[0.6cqw] md:px-[1.6cqw] md:py-[0.6cqw] md:text-[1.5cqw]">
            Approve
          </span>
        </div>
      </div>
    </div>
  );
}

/** The 90-second video, with the drawn cover until someone presses play. */
export default function VslFrame() {
  return <VslPlayer {...DISTRIBUTOR_VIDEO} cover={<VslCover />} />;
}
