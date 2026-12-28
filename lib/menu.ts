// Finds the place of an address in the side menu.
import type { Metadata } from 'next';
import { MENU, type MenuGroup, type MenuItem, type SubItem } from '@/config/menu';

export type MenuPlace = { group: MenuGroup; item: MenuItem; page: SubItem };

const PLACES: MenuPlace[] = MENU.flatMap((group) =>
  group.items.flatMap((item) => (item.children ?? [item]).map((page) => ({ group, item, page }))),
);

/** The deepest menu page the address belongs to: /orders/10481 → «Усі замовлення». */
export function findPlace(pathname: string): MenuPlace | undefined {
  return PLACES.filter(({ page }) => pathname === page.href || pathname.startsWith(`${page.href}/`)).sort(
    (a, b) => b.page.href.length - a.page.href.length,
  )[0];
}

export const pageHeading = (page: SubItem) => page.heading ?? page.title;

/** Tab title for a menu page. */
export function menuMetadata(href: string): Metadata {
  const place = findPlace(href);
  return { title: place && pageHeading(place.page) };
}
