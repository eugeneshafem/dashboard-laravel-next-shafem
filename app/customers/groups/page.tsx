import { Suspense } from 'react';
import { GroupsTable } from '@/components/sections/customers/GroupsTable';
import { Button } from '@/components/ui/Button';
import { PageHead } from '@/components/ui/PageHead';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { getCustomerGroups } from '@/lib/api/customers';
import { menuMetadata, pageCrumbs } from '@/lib/menu';

export const metadata = menuMetadata('/customers/groups');

export default async function CustomerGroupsPage() {
  const groups = await getCustomerGroups();
  return (
    <>
      <PageHead
        isTight
        crumbs={pageCrumbs('/customers/groups')}
        title="Групи покупців"
        actions={
          <Button href="/customers/groups/new" icon="plus">
            Додати групу
          </Button>
        }
      />
      <Suspense fallback={<TableSkeleton rows={2} />}>
        <GroupsTable initialGroups={groups} />
      </Suspense>
    </>
  );
}
