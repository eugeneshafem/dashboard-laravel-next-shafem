import { Suspense } from 'react';
import { StatusesTable } from '@/components/sections/statuses/StatusesTable';
import { Button } from '@/components/ui/Button';
import { PageHead } from '@/components/ui/PageHead';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { UrlTabPanel } from '@/components/ui/UrlTabPanel';
import { getStatuses } from '@/lib/api/statuses';
import { menuMetadata, pageCrumbs } from '@/lib/menu';
import type { StatusKind } from '@/types/statuses';

const HREF = '/orders/statuses';
const KINDS: StatusKind[] = ['order', 'payment', 'ttn'];

export const metadata = menuMetadata(HREF);

async function StatusesPanel({ kind }: { kind: StatusKind }) {
  const addHref = `${HREF}/new${kind === 'order' ? '' : `?kind=${kind}`}`;
  return (
    <>
      <PageHead
        hasMobileText
        crumbs={pageCrumbs(HREF)}
        title="Статуси"
        text={
          <>
            Назви й кольори статусів. Порядок <span className="max-lg:hidden">у таблиці </span>такий самий, як у списках
            вибору.
          </>
        }
        actions={
          kind !== 'ttn' && (
            <Button href={addHref} icon="plus">
              Додати статус
            </Button>
          )
        }
      />
      <StatusesTable kind={kind} initialStatuses={await getStatuses(kind)} addHref={addHref} />
    </>
  );
}

export default function StatusesPage() {
  return (
    <Suspense fallback={<TableSkeleton />}>
      <UrlTabPanel
        param="kind"
        panels={KINDS.map((kind) => ({ value: kind, content: <StatusesPanel kind={kind} /> }))}
      />
    </Suspense>
  );
}
