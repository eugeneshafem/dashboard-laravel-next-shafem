// Names of the payment and TTN states and the status options for lists.
import type { StatusOption } from '@/components/ui/Badge';
import type { Option } from '@/components/ui/OptionList';
import type { Order, PaymentState, TtnState } from '@/types/orders';
import type { Status } from '@/types/statuses';

export const PAYMENT_STATES: (Option<PaymentState> & { dot: 'green' | 'yellow' | 'grey' | 'red' })[] = [
  { value: 'paid', label: 'Оплачено', dot: 'green' },
  { value: 'unpaid', label: 'Не оплачено', dot: 'yellow' },
  { value: 'cod', label: 'При отриманні', dot: 'grey' },
  { value: 'refunded', label: 'Повернено', dot: 'red' },
];

export const TTN_STATES: Option<TtnState | 'none'>[] = [
  { value: 'none', label: 'Не створено' },
  { value: 'created', label: 'Створено' },
  { value: 'transit', label: 'У дорозі' },
  { value: 'branch', label: 'У відділенні' },
  { value: 'received', label: 'Отримано' },
  { value: 'refused', label: 'Відмова' },
];

export const paymentState = (order: Order) =>
  PAYMENT_STATES.find((option) => option.value === order.payment.state) ?? PAYMENT_STATES[0];

export const ttnLabel = (state: TtnState) => TTN_STATES.find((option) => option.value === state)?.label ?? '';

export const toStatusOptions = (statuses: Status[]): StatusOption[] =>
  statuses.map((status) => ({
    value: status.code,
    label: status.name.uk,
    dotColor: status.dot ?? status.background,
    colors: { background: status.background, color: status.color },
  }));

export const itemsCount = (order: Pick<Order, 'items'>) => order.items.reduce((sum, item) => sum + item.count, 0);

export const ORDER_WORDS = ['замовлення', 'замовлення', 'замовлень'] as const;
