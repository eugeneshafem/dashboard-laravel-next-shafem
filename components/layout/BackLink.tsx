'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon } from '@/components/icons/Icon';
import { TEXT } from '@/config/texts';
import { listHref } from '@/lib/menu';

/** Link to the list on the pages inside a section: a record, a new record. */
export function BackLink() {
  const pathname = usePathname();
  const href = listHref(pathname);
  if (!href || href === pathname) return null;
  return (
    <Link
      href={href}
      className="back-link fill flex h-9 items-center gap-2 rounded-8 border border-line-field bg-white pl-[11px] pr-[15px] text-13 font-medium [--fill:theme(colors.surface.hover)]"
    >
      <Icon name="chevronLeft" />
      {TEXT.back}
    </Link>
  );
}
