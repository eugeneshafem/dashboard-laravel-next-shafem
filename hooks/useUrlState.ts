'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';

type Updates = Record<string, string | number | null | undefined>;

/** Tabs, filters, search and page number live in the address bar: a link opens the same view. */
export function useUrlState() {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  /** Address with the changes applied. An empty value removes the key; any change except the page resets it to 1. */
  function hrefWith(updates: Updates) {
    const next = new URLSearchParams(params);
    if (!('page' in updates)) next.delete('page');
    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === undefined || value === '') next.delete(key);
      else next.set(key, String(value));
    }
    const query = next.toString();
    return query ? `${pathname}?${query}` : pathname;
  }

  return {
    params,
    hrefWith,
    update: (updates: Updates) => router.replace(hrefWith(updates), { scroll: false }),
  };
}
