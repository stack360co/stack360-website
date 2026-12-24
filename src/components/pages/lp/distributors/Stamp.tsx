'use client';

import { useEffect, useRef } from 'react';

/**
 * The guarantee stamp on the sales order. It lands once, when it first scrolls onto the screen, and
 * the order card gives a small jolt as it hits (CSS in globals.css). Without JavaScript, or with
 * reduced motion, it is simply there, tilted. The † points to the terms printed under the total.
 */
export default function Stamp({ lines }: { lines: readonly [string, string] }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const stamp = ref.current;
    if (!stamp || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    // Only a stamp still below the screen waits to land; one already in view just stays put.
    if (stamp.getBoundingClientRect().top < window.innerHeight) {
      return;
    }
    const order = stamp.closest<HTMLElement>('[data-order]');
    stamp.dataset.state = 'armed';
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) {
          return;
        }
        observer.disconnect();
        stamp.dataset.state = 'landed';
        if (order) {
          order.dataset.jolt = '';
        }
      },
      { threshold: 0.6 }
    );
    observer.observe(stamp);
    return () => {
      observer.disconnect();
      if (stamp.dataset.state === 'armed') {
        delete stamp.dataset.state;
      }
    };
  }, []);

  return (
    <p
      ref={ref}
      className="stamp inline-block rounded-sm border-[3px] border-double border-primary-dark px-md py-sm text-lg leading-tight font-black uppercase tracking-wide text-primary-dark mix-blend-multiply sm:text-xl"
    >
      {lines[0]}
      <br />
      {lines[1]}
      <span aria-hidden>†</span>
    </p>
  );
}
