'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Icon } from '@/components/icons/Icon';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { DataTable } from '@/components/ui/DataTable';
import { EditLink } from '@/components/ui/EditLink';
import { EmptyState } from '@/components/ui/EmptyState';
import { SearchField, SelectionActions } from '@/components/ui/Filters';
import { IconButton } from '@/components/ui/IconButton';
import { MobileCard } from '@/components/ui/MobileCard';
import { SelectionBar } from '@/components/ui/SelectionBar';
import { useToast } from '@/components/ui/Toasts';
import { TEXT } from '@/config/texts';
import { useSelection } from '@/hooks/useSelection';
import { useUrlState } from '@/hooks/useUrlState';
import { currencyLabel } from '@/lib/currencies';
import { groupRemoveText } from '@/lib/customerOptions';
import type { GroupRecord } from '@/types/customers';
import type { Column } from '@/types/table';

/** «Групи покупців»: name, currency, number of customers. */
export function GroupsTable({ initialGroups }: { initialGroups: GroupRecord[] }) {
  const { params, update } = useUrlState();
  const selection = useSelection();
  const showToast = useToast();
  // STUB: changes live until the page is reloaded. BACKEND: send them to the API.
  const [groups, setGroups] = useState(initialGroups);
  const [removing, setRemoving] = useState<GroupRecord[]>([]);

  const search = params.get('q') ?? '';
  const rows = groups.filter(({ name }) => name.toLowerCase().includes(search.toLowerCase()));
  const ids = rows.map(({ id }) => id);

  function remove() {
    setGroups((prev) => prev.filter((group) => !removing.includes(group)));
    showToast(removing.length > 1 ? 'Групи видалено' : 'Групу видалено');
    setRemoving([]);
    selection.clear();
  }
  // CLIENT: deleting is the only action for several groups
  const askRemove = () => setRemoving(groups.filter(({ id }) => selection.has(id)));

  const count = ({ id, name, customers }: GroupRecord) =>
    customers ? (
      <Link
        href={`/customers?group=${id}`}
        aria-label={`Покупці групи «${name}»: ${customers}`}
        className="transition-colors hover:text-accent"
      >
        {customers}
      </Link>
    ) : (
      0
    );
  const buttons = (group: GroupRecord, iconSize?: number) => (
    <>
      <IconButton
        icon="pencil"
        iconSize={iconSize}
        label={`Редагувати «${group.name}»`}
        href={`/customers/groups/${group.id}`}
      />
      <IconButton
        icon="trash"
        iconSize={iconSize}
        tone="danger"
        label={`${TEXT.remove} «${group.name}»`}
        onClick={() => setRemoving([group])}
      />
    </>
  );

  const columns: Column<GroupRecord>[] = [
    {
      key: 'name',
      title: 'Назва',
      width: 260,
      isFluid: true,
      pin: 'left',
      className: 'pl-[11px]',
      cell: ({ id, name }) => (
        <EditLink href={`/customers/groups/${id}`} className="font-semibold">
          {name}
        </EditLink>
      ),
    },
    { key: 'currency', title: 'Валюта', width: 200, cell: ({ currency }) => currencyLabel(currency) },
    { key: 'customers', title: 'Покупців', width: 160, cell: count },
    {
      key: 'actions',
      title: <span className="sr-only">Дії</span>,
      width: 113,
      pin: 'right',
      className: 'pr-[19px]',
      cell: (group) => <div className="flex justify-end gap-2">{buttons(group)}</div>,
    },
  ];

  return (
    <>
      <div className="flex items-center gap-2">
        <SearchField
          value={search}
          onChange={(q) => update({ q })}
          placeholder="Назва групи"
          className="max-lg:min-w-0 max-lg:grow"
        />
        {selection.count > 0 && (
          <div className="flex gap-2 max-lg:hidden">
            <SelectionActions count={selection.count} onRemove={askRemove} onClear={selection.clear} />
          </div>
        )}
      </div>
      <div className="flex items-center justify-between lg:hidden">
        <Checkbox
          checked={ids.length > 0 && ids.every(selection.has)}
          onChange={() => selection.toggleAll(ids)}
          className="gap-2.5"
        >
          <span className="text-14 font-medium text-ink">{TEXT.selectAll}</span>
        </Checkbox>
        <Button href="/customers/groups/new" aria-label="Додати групу" className="w-11 !px-0">
          <Icon name="plus" size={20} stroke={1.5} />
        </Button>
      </div>

      <DataTable
        label="Групи покупців"
        columns={columns}
        rows={rows}
        rowId={({ id }) => id}
        rowName={({ name }) => name}
        rowHeight={58}
        selection={selection}
        empty={
          <EmptyState
            action={
              search && (
                <Button variant="secondary" onClick={() => update({ q: null })}>
                  {TEXT.resetFilters}
                </Button>
              )
            }
          />
        }
        card={(group) => (
          <MobileCard
            href={`/customers/groups/${group.id}`}
            title={group.name}
            isSelected={selection.has(group.id)}
            onSelect={() => selection.toggle(group.id)}
            rows={[
              { label: 'Валюта', value: currencyLabel(group.currency) },
              { label: 'Покупців', value: count(group) },
            ]}
            actions={buttons(group, 18)}
          />
        )}
      />

      <SelectionBar count={selection.count} onRemove={askRemove} onClear={selection.clear} />
      <ConfirmModal
        isOpen={removing.length > 0}
        onClose={() => setRemoving([])}
        onConfirm={remove}
        title={
          removing.length > 1 ? `Видалити групи: ${removing.length}?` : `Видалити групу «${removing[0]?.name ?? ''}»?`
        }
        text={groupRemoveText(removing)}
      />
    </>
  );
}
