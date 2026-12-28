import { Card, DataRows } from '@/components/ui/Card';
import { cn } from '@/lib/cn';
import { formatMoment } from '@/lib/dates';
import type { RecordHistory } from '@/types/history';

/** «Історія» of an article or a page: who added and changed it. */
export function HistoryCard({ history, className }: { history: RecordHistory; className?: string }) {
  const { addedBy, addedAt, changedBy, changedAt } = history;
  return (
    <Card isTight title="Історія" className={cn('lg:[&_.data-rows]:gap-3.5', className)}>
      <DataRows
        rows={[
          { label: addedBy.gender === 'female' ? 'Додала' : 'Додав', value: addedBy.name },
          { label: 'Додано', value: formatMoment(addedAt, ', ') },
          { label: changedBy.gender === 'female' ? 'Змінила' : 'Змінив', value: changedBy.name },
          { label: 'Змінено', value: formatMoment(changedAt, ', ') },
        ]}
      />
    </Card>
  );
}
