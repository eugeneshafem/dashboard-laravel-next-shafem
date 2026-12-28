import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ControlsDemo } from '@/components/sections/ui-kit/ControlsDemo';
import { TableDemo } from '@/components/sections/ui-kit/TableDemo';
import { PageHead } from '@/components/ui/PageHead';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { DEMO_ORDERS } from '@/data/ui-kit';

export const metadata: Metadata = { title: 'UI kit' };

/** Gallery of the shared components. It is not in the menu, only for checking. */
export default function UiKitPage() {
  return (
    <>
      <PageHead crumbs={[{ title: 'Система' }, { title: 'UI kit' }]} title="UI kit" />
      <Suspense fallback={<TableSkeleton />}>
        <TableDemo orders={DEMO_ORDERS} />
      </Suspense>
      <ControlsDemo />
    </>
  );
}
