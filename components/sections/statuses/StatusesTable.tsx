'use client';

import { useState, type KeyboardEvent } from 'react';
import { Icon } from '@/components/icons/Icon';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { DataTable } from '@/components/ui/DataTable';
import { SelectionActions } from '@/components/ui/Filters';
import { IconButton } from '@/components/ui/IconButton';
import { MobileCard } from '@/components/ui/MobileCard';
import { SelectionBar } from '@/components/ui/SelectionBar';
import { UrlTabs } from '@/components/ui/Tabs';
import { useToast } from '@/components/ui/Toasts';
import { TEXT } from '@/config/texts';
import { useSelection } from '@/hooks/useSelection';
import type { Status, StatusKind } from '@/types/statuses';
import type { Column } from '@/types/table';
import { DeleteStatus } from './DeleteStatus';

const TABS = [
  { value: 'order', label: 'Замовлення' },
  { value: 'payment', label: 'Оплата' },
  { value: 'ttn', label: 'ТТН' },
];
const NOTES: Record<StatusKind, string> = {
  order: 'Статус «Нове» отримує кожне нове замовлення, тому видалити його не можна. Назву й кольори змінити можна.',
  payment: 'Статуси із замком ставить monobank автоматично. Їх не можна видалити, але назву й кольори змінити можна.',
  ttn: 'Ці статуси надходять із Нової пошти автоматично. Додати чи видалити їх не можна, але назву й кольори змінити можна.',
};

type StatusesTableProps = { kind: StatusKind; initialStatuses: Status[]; addHref: string };

export function StatusesTable({ kind, initialStatuses, addHref }: StatusesTableProps) {
  const showToast = useToast();
  const selection = useSelection();
  // STUB: changes live until the page is reloaded. BACKEND: send the order and the deletion to the API.
  const [statuses, setStatuses] = useState(initialStatuses);
  const [dragged, setDragged] = useState<string>();
  const [removing, setRemoving] = useState<Status[]>([]);
  const canEditList = kind !== 'ttn';

  function move(id: string, to: number) {
    setStatuses((prev) => {
      const from = prev.findIndex((status) => status.id === id);
      if (from < 0 || from === to || to < 0 || to >= prev.length) return prev;
      const next = [...prev];
      next.splice(to, 0, ...next.splice(from, 1));
      return next;
    });
  }

  function handleKey(event: KeyboardEvent, id: string) {
    const shift = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    if (!shift) return;
    event.preventDefault();
    move(id, statuses.findIndex((status) => status.id === id) + shift);
  }

  function askRemove() {
    const free = statuses.filter((status) => selection.has(status.id) && !status.isLocked);
    if (free.length) setRemoving(free);
    else showToast('Цей статус видалити не можна', { tone: 'error' });
  }

  function remove(replacement?: string) {
    const orders = removing.reduce((sum, status) => sum + status.orders, 0);
    setStatuses((prev) =>
      prev
        .filter((status) => !removing.includes(status))
        .map((status) => (status.code === replacement ? { ...status, orders: status.orders + orders } : status)),
    );
    showToast(removing.length > 1 ? 'Статуси видалено' : 'Статус видалено');
    setRemoving([]);
    selection.clear();
  }

  const badge = (status: Status) => <Badge colors={status}>{status.name.uk}</Badge>;
  const actions = (status: Status, className?: string) => (
    <>
      <IconButton
        icon="pencil"
        label={`Редагувати «${status.name.uk}»`}
        href={`/orders/statuses/${status.id}`}
        className={className}
      />
      {status.isLocked ? (
        <span
          role="img"
          aria-label="Видалити не можна"
          title="Видалити не можна"
          className={`flex size-[38px] shrink-0 items-center justify-center rounded-8 bg-surface-switch text-ink-secondary ${className ?? ''}`}
        >
          <Icon name="lock" />
        </span>
      ) : (
        <IconButton
          icon="trash"
          tone="danger"
          label={`${TEXT.remove} «${status.name.uk}»`}
          onClick={() => setRemoving([status])}
          className={className}
        />
      )}
    </>
  );

  const columns: Column<Status>[] = [
    {
      key: 'drag',
      title: <span className="sr-only">Порядок</span>,
      width: canEditList ? 34 : 54,
      className: canEditList ? undefined : 'pl-5',
      cell: ({ id, name }) => (
        <button
          type="button"
          draggable
          aria-label={`Змінити порядок: ${name.uk}. Стрілки вгору та вниз`}
          title="Перетягніть, щоб змінити порядок"
          onDragStart={(event) => {
            event.dataTransfer.effectAllowed = 'move';
            event.dataTransfer.setData('text/plain', name.uk);
            const row = event.currentTarget.closest('tr');
            if (row) event.dataTransfer.setDragImage(row, 60, 30);
            setDragged(id);
          }}
          onDragEnd={() => setDragged(undefined)}
          onKeyDown={(event) => handleKey(event, id)}
          className="relative flex cursor-grab rounded-4 text-ink-muted transition-colors before:absolute before:-inset-2 hover:text-ink active:cursor-grabbing"
        >
          <Icon name="drag" />
        </button>
      ),
    },
    { key: 'name', title: 'Назва', width: 180, isFluid: true, cell: badge },
    { key: 'orders', title: 'Замовлень', width: 160, cell: ({ orders }) => orders },
    { key: 'email', title: 'E-mail покупцю', width: 200, cell: ({ sendsEmail }) => (sendsEmail ? 'Так' : 'Ні') },
    {
      key: 'actions',
      title: <span className="sr-only">Дії</span>,
      width: 250,
      className: 'pr-5',
      cell: (status) => <div className="flex justify-end gap-2">{actions(status)}</div>,
    },
  ];
  const ids = statuses.map((status) => status.id);

  return (
    <>
      <div className="flex items-center gap-2">
        <div className="max-lg:grow">
          <UrlTabs param="kind" tabs={TABS} label="Вид статусів" isCompact />
        </div>
        {selection.count > 0 && (
          <div className="flex gap-2 max-lg:hidden">
            <SelectionActions onRemove={askRemove} onClear={selection.clear} />
          </div>
        )}
        {canEditList && (
          <Button href={addHref} aria-label="Додати статус" className="w-11 !px-0 lg:hidden">
            <Icon name="plus" size={20} stroke={1.5} />
          </Button>
        )}
      </div>
      {canEditList && (
        <Checkbox
          checked={ids.length > 0 && ids.every(selection.has)}
          onChange={() => selection.toggleAll(ids)}
          className="h-9 w-fit gap-2.5 lg:!hidden"
        >
          <span className="text-14 font-medium text-ink">{TEXT.selectAll}</span>
        </Checkbox>
      )}
      <DataTable
        isRoomy
        label="Статуси"
        columns={columns}
        rows={statuses}
        rowId={(status) => status.id}
        rowName={(status) => status.name.uk}
        selection={canEditList ? selection : undefined}
        rowHeight={62}
        rowProps={(status) => ({
          onDragOver: (event) => {
            if (!dragged) return;
            event.preventDefault();
            move(dragged, statuses.indexOf(status));
          },
          onDrop: (event) => event.preventDefault(),
        })}
        card={(status) => (
          <MobileCard
            title={status.name.uk}
            heading={badge(status)}
            isSelected={canEditList && selection.has(status.id)}
            onSelect={canEditList ? () => selection.toggle(status.id) : undefined}
            status={<div className="flex gap-2.5">{actions(status, 'max-lg:!size-10')}</div>}
            rows={[
              { label: 'Замовлень', value: status.orders },
              { label: 'E-mail покупцю', value: status.sendsEmail ? 'Так' : 'Ні' },
            ]}
            className="!p-3"
          />
        )}
      />
      <p className="text-12.5 leading-[18px] text-ink-secondary max-lg:text-13 max-lg:leading-[16px]">{NOTES[kind]}</p>
      <SelectionBar count={selection.count} onRemove={askRemove} onClear={selection.clear} />
      <DeleteStatus removing={removing} statuses={statuses} onClose={() => setRemoving([])} onConfirm={remove} />
    </>
  );
}
