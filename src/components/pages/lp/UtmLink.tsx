'use client';

import { type ComponentProps, useEffect, useState } from 'react';

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'] as const;

/**
 * A link that carries the utm_* parameters this page arrived with on to the next page, so a
 * booking made there is still credited to the ad. The page itself stays static: the parameters
 * are added in the browser, and the plain link works without them.
 */
export default function UtmLink({
  href,
  children,
  ...props
}: Omit<ComponentProps<'a'>, 'href'> & { href: string }) {
  const [target, setTarget] = useState(href);

  useEffect(() => {
    const here = new URLSearchParams(window.location.search);
    const url = new URL(href, window.location.origin);
    for (const key of UTM_KEYS) {
      const value = here.get(key)?.slice(0, 100);
      if (value && !url.searchParams.has(key)) {
        url.searchParams.set(key, value);
      }
    }
    setTarget(`${url.pathname}${url.search}${url.hash}`);
  }, [href]);

  return (
    <a href={target} {...props}>
      {children}
    </a>
  );
}
