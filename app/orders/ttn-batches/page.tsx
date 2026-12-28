import { Suspense } from 'react';
import { BatchesTable } from '@/components/sections/batches/BatchesTable';
import { PageHead } from '@/components/ui/PageHead';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { getBatches } from '@/lib/api/batches';
import { menuMetadata, pageCrumbs } from '@/lib/menu';

const HREF = '/orders/ttn-batches';

export const metadata = menuMetadata(HREF);

export default async function BatchesPage() {
  const batches = await getBatches();
  return (
    <>
      <PageHead
        hasMobileText
        crumbs={pageCrumbs(HREF)}
        title="Пакети ТТН"
        className="lg:mb-0.5"
        text="Пакет створюється, коли ви масово створюєте ТТН у списку замовлень."
      />
      <Suspense fallback={<TableSkeleton rows={10} />}>
        <BatchesTable batches={batches} />
      </Suspense>
    </>
  );
}
