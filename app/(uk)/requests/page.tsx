import { Suspense } from 'react';
import { RequestsTable } from '@/components/sections/requests/RequestsTable';
import { PageHead } from '@/components/ui/PageHead';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { getRequests } from '@/lib/api/requests';
import { menuMetadata, pageCrumbs } from '@/lib/menu';

export const metadata = menuMetadata('/requests');

export default async function RequestsPage() {
  const requests = await getRequests();
  return (
    <>
      <PageHead
        hasMobileText
        crumbs={pageCrumbs('/requests')}
        title="Заявки з форм"
        text="Повідомлення, які покупці надіслали через форми на сайті."
      />
      <Suspense fallback={<TableSkeleton rows={10} />}>
        <RequestsTable initialRequests={requests} />
      </Suspense>
    </>
  );
}
