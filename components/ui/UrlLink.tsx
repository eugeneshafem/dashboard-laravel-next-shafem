'use client';

import Link from 'next/link';
import type { ComponentProps } from 'react';

type UrlLinkProps = Omit<ComponentProps<typeof Link>, 'href' | 'prefetch' | 'onNavigate'> & {
  href: string;
  /** Shows the page from the top. */
  isToTop?: boolean;
};

/**
 * Link to another view of the same page: a tab, sorting, page number. Only the address changes, without a request to the server.
 * BACKEND: when the lists are filtered by the API, load the new data here.
 */
export function UrlLink({ href, isToTop, ...props }: UrlLinkProps) {
  return (
    <Link
      href={href}
      prefetch={false}
      onNavigate={(event) => {
        event.preventDefault();
        window.history.pushState(null, '', href);
        if (isToTop) window.scrollTo({ top: 0 });
      }}
      {...props}
    />
  );
}
