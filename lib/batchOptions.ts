// Names and colours of the batch states.
import type { BadgeTone } from '@/components/ui/Badge';
import type { BatchOrder, BatchState } from '@/types/batches';

type State = { label: string; tone: BadgeTone };

export const BATCH_STATES: Record<BatchState, State> = {
  forming: { label: 'Формується', tone: 'forming' },
  done: { label: 'Завершено', tone: 'sent' },
  partial: { label: 'Частково', tone: 'partial' },
  failed: { label: 'Помилка', tone: 'failed' },
};

export const BATCH_ORDER_STATES: Record<BatchOrder['state'], State> = {
  created: { label: 'Створено', tone: 'sent' },
  failed: { label: 'Помилка', tone: 'failed' },
  queued: { label: 'У черзі', tone: 'forming' },
  none: { label: 'Не створено', tone: 'forming' },
};
