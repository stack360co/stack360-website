'use client';

import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { primaryButton } from './styles';

/** The page parts that already show a booking button; the bar hides while any is on screen. */
const BOOKING_PARTS = ['hero-cta', 'start', 'offer-cta', 'closing'];

/**
 * Phones only: a booking button at the bottom of the screen, within thumb reach, whenever none of
 * the page's own booking buttons or the calendar is on screen. The footer leaves room for it.
 */
export default function StickyBook({ label, note }: { label: string; note: string }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const parts = BOOKING_PARTS.map((id) => document.getElementById(id)).filter(
      (part): part is HTMLElement => part !== null
    );
    const onScreen = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          onScreen.add(entry.target);
        } else {
          onScreen.delete(entry.target);
        }
      }
      setShow(onScreen.size === 0);
    });
    for (const part of parts) {
      observer.observe(part);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <div
      inert={!show}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-neutral-200 bg-neutral-50 px-lg pt-sm pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-6px_20px_rgb(23_23_23/0.08)] transition-transform duration-300 ease-out motion-reduce:transition-none md:hidden ${
        show ? 'translate-y-0' : 'translate-y-full'
      }`}
    >
      <a href="#start" className={`w-full ${primaryButton}`}>
        {label}
        <ArrowRight size={16} aria-hidden />
      </a>
      <p className="mt-xs text-center text-xs font-semibold text-neutral-700">{note}</p>
    </div>
  );
}
