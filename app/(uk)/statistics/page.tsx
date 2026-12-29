import { Suspense } from 'react';
import { StatisticsBoard } from '@/components/sections/statistics/StatisticsBoard';
import { PageHead } from '@/components/ui/PageHead';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { getStatistics } from '@/lib/api/statistics';
import { menuMetadata, pageCrumbs } from '@/lib/menu';

export const metadata = menuMetadata('/statistics');

/** The numbers change all the time: the page is built for every visit. */
export const dynamic = 'force-dynamic';

export default async function StatisticsPage() {
  return (
    <>
      <PageHead isTight crumbs={pageCrumbs('/statistics')} title="Статистика" />
      <Suspense fallback={<TableSkeleton rows={10} />}>
        <StatisticsBoard statistics={await getStatistics()} />
      </Suspense>
    </>
  );
}
