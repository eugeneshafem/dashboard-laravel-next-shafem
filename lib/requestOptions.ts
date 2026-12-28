// Names and colours of the request statuses.
import type { StatusOption } from '@/components/ui/Badge';
import type { RequestState } from '@/types/requests';

export const REQUEST_STATES: StatusOption<RequestState>[] = [
  { value: 'new', label: 'Нова', tone: 'new', dot: 'yellow' },
  { value: 'progress', label: 'В роботі', tone: 'progress', dot: 'grey' },
  { value: 'done', label: 'Виконана', tone: 'done', dot: 'green' },
];

export const requestState = (state: RequestState) =>
  REQUEST_STATES.find((option) => option.value === state) ?? REQUEST_STATES[0];

export const REQUEST_WORDS = ['заявку', 'заявки', 'заявок'] as const;
