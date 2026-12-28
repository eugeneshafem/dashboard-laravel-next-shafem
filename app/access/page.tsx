import { Suspense } from 'react';
import { AccessBoard } from '@/components/sections/access/AccessBoard';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { getPanelUsers, getRoles } from '@/lib/api/access';
import { menuMetadata } from '@/lib/menu';

export const metadata = menuMetadata('/access');

/** The time of the last visit changes: the page is built for every visit. */
export const dynamic = 'force-dynamic';

export default async function AccessPage() {
  const [users, roles] = await Promise.all([getPanelUsers(), getRoles()]);
  return (
    <Suspense fallback={<TableSkeleton rows={4} />}>
      <AccessBoard initialUsers={users} initialRoles={roles} />
    </Suspense>
  );
}
