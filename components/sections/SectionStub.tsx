import { PageHead } from '@/components/ui/PageHead';
import { findPlace, pageCrumbs, pageHeading } from '@/lib/menu';

/** STUB: heading of a section that is not built yet. */
export function SectionStub({ href }: { href: string }) {
  const place = findPlace(href);
  if (!place) return null;
  return <PageHead crumbs={pageCrumbs(href)} title={pageHeading(place.page)} />;
}
