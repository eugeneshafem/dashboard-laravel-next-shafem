'use client';

import { useState } from 'react';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { Select } from '@/components/ui/Select';
import { ORDER_WORDS, toStatusOptions } from '@/lib/orderOptions';
import { plural } from '@/lib/format';
import type { Status } from '@/types/statuses';

type DeleteStatusProps = {
  /** Statuses to delete; empty while the window is closed. */
  removing: Status[];
  /** All statuses of the same kind. */
  statuses: Status[];
  onClose: () => void;
  /** Code of the status that the orders get, when there are orders. */
  onConfirm: (replacement?: string) => void;
};

/** Asks which status the orders get instead of the deleted one. */
export function DeleteStatus({ removing, statuses, onClose, onConfirm }: DeleteStatusProps) {
  const [chosen, setChosen] = useState<string>();
  const options = toStatusOptions(statuses.filter((status) => !removing.includes(status)));
  const replacement = options.find((option) => option.value === chosen)?.value ?? options[0]?.value;
  const orders = removing.reduce((sum, status) => sum + status.orders, 0);
  const isOne = removing.length === 1;
  const name = isOne ? `Статус «${removing[0].name.uk}»` : 'Вибрані статуси';
  const text = orders
    ? `${name} ${isOne ? 'має' : 'мають'} ${plural(orders, ORDER_WORDS)}.\nВиберіть, який статус ${orders === 1 ? 'воно отримає' : 'вони отримають'}.`
    : `${name} не ${isOne ? 'має' : 'мають'} замовлень.`;

  return (
    <ConfirmModal
      isOpen={removing.length > 0}
      onClose={onClose}
      title={removing.length > 1 ? 'Видалити статуси?' : 'Видалити статус?'}
      text={text}
      onConfirm={() => onConfirm(orders ? replacement : undefined)}
    >
      {orders > 0 && (
        <Select label="Новий статус для замовлень" options={options} value={replacement} onChange={setChosen} />
      )}
    </ConfirmModal>
  );
}
