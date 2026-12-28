import { Suspense } from 'react';
import { ExportButton } from '@/components/sections/newsletter/ExportButton';
import { SubscribersTable } from '@/components/sections/newsletter/SubscribersTable';
import { PageHead } from '@/components/ui/PageHead';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { getSubscribers } from '@/lib/api/newsletter';
import { menuMetadata, pageCrumbs } from '@/lib/menu';

export const metadata = menuMetadata('/newsletter');

export default async function NewsletterPage() {
  const subscribers = await getSubscribers();
  return (
    <>
      <PageHead isTight crumbs={pageCrumbs('/newsletter')} title="Розсилка" actions={<ExportButton />} />
      <Suspense fallback={<TableSkeleton rows={10} />}>
        <SubscribersTable initialSubscribers={subscribers} />
      </Suspense>
    </>
  );
}
