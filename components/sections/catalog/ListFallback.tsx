import { PageHead } from '@/components/ui/PageHead';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { pageCrumbs } from '@/lib/menu';

/** Heading and grey rows while a list of the catalogue is loading. */
export function ListFallback({ href, title }: { href: string; title: string }) {
  return (
    <>
      <PageHead isTight crumbs={pageCrumbs(href)} title={title} />
      <TableSkeleton rows={10} />
    </>
  );
}
