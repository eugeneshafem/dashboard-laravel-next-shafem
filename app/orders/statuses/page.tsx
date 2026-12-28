import { StatusesTable } from '@/components/sections/statuses/StatusesTable';
import { Button } from '@/components/ui/Button';
import { PageHead } from '@/components/ui/PageHead';
import { getStatuses, toStatusKind } from '@/lib/api/statuses';
import { menuMetadata, pageCrumbs } from '@/lib/menu';

const HREF = '/orders/statuses';

export const metadata = menuMetadata(HREF);

type Props = { searchParams: Promise<{ kind?: string | string[] }> };

export default async function StatusesPage({ searchParams }: Props) {
  const kind = toStatusKind((await searchParams).kind);
  const statuses = await getStatuses(kind);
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
      <StatusesTable key={kind} kind={kind} initialStatuses={statuses} addHref={addHref} />
    </>
  );
}
