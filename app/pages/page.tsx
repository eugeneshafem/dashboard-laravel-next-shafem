import { Suspense } from 'react';
import { PagesTable } from '@/components/sections/pages/PagesTable';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { getPages } from '@/lib/api/pages';
import { menuMetadata } from '@/lib/menu';

export const metadata = menuMetadata('/pages');

export default async function PagesPage() {
  return (
    <Suspense fallback={<TableSkeleton rows={10} />}>
      <PagesTable initialPages={await getPages()} />
    </Suspense>
  );
}
