import { PageHead, type Crumb } from '@/components/ui/PageHead';
import { findPlace, pageHeading } from '@/lib/menu';

/** STUB: heading of a section that is not built yet. */
export function SectionStub({ href }: { href: string }) {
  const place = findPlace(href);
  if (!place) return null;
  const { group, item, page } = place;
  const crumbs: Crumb[] = [{ title: group.title }];
  if (page.href !== item.href) crumbs.push({ title: item.title, href: item.href });
  crumbs.push({ title: pageHeading(page) });
  return <PageHead crumbs={crumbs} title={pageHeading(page)} />;
}
