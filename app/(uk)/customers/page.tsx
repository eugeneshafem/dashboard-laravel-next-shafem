import { Suspense } from 'react';
import { CustomersTable } from '@/components/sections/customers/CustomersTable';
import { Button } from '@/components/ui/Button';
import { PageHead } from '@/components/ui/PageHead';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { getCustomers } from '@/lib/api/customers';
import { menuMetadata, pageCrumbs } from '@/lib/menu';

export const metadata = menuMetadata('/customers');

export default async function CustomersPage() {
  const customers = await getCustomers();
  return (
    <>
      <PageHead
        isTight
        crumbs={pageCrumbs('/customers')}
        title="Покупці"
        actions={
          <Button href="/customers/new" icon="plus">
            Додати покупця
          </Button>
        }
      />
      <Suspense fallback={<TableSkeleton rows={10} />}>
        <CustomersTable initialCustomers={customers} />
      </Suspense>
    </>
  );
}
