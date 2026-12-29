'use client';

import { useState } from 'react';
import { ActionMenu } from '@/components/ui/ActionMenu';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { StatusButton, StatusSelect } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { CommentMark } from '@/components/ui/CommentMark';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { DataTable, TwoLines } from '@/components/ui/DataTable';
import { EditLink } from '@/components/ui/EditLink';
import { EmptyState } from '@/components/ui/EmptyState';
import { FilterChips, SearchField, SelectionActions } from '@/components/ui/Filters';
import { IconButton } from '@/components/ui/IconButton';
import { MobileCard } from '@/components/ui/MobileCard';
import { PageLink } from '@/components/ui/PageLink';
import { Pagination } from '@/components/ui/Pagination';
import { PeriodFilter, PeriodSheet, periodLabel, periodRange } from '@/components/ui/PeriodFilter';
import { PhoneLink } from '@/components/ui/PhoneLink';
import { SelectionBar } from '@/components/ui/SelectionBar';
import { SheetActions, SheetOptions } from '@/components/ui/SheetList';
import { UrlTabs } from '@/components/ui/Tabs';
import { useToast } from '@/components/ui/Toasts';
import { TEXT } from '@/config/texts';
import { usePagedRows } from '@/hooks/usePagedRows';
import { useSelection } from '@/hooks/useSelection';
import { useUrlPeriod } from '@/hooks/useUrlPeriod';
import { useUrlState } from '@/hooks/useUrlState';
import { formatDay, formatMoment, formatTime } from '@/lib/dates';
import { plural } from '@/lib/format';
import { REQUEST_STATES, REQUEST_WORDS, requestState } from '@/lib/requestOptions';
import type { FormRequest, RequestState } from '@/types/requests';
import type { Column } from '@/types/table';

const TABS = [
  { value: '', label: 'Усі' },
  { value: 'new', label: 'Нові' },
  { value: 'progress', label: 'В роботі' },
  { value: 'done', label: 'Виконані' },
];
const SEARCH = 'Ім’я, телефон або e-mail';

export function RequestsTable({ initialRequests }: { initialRequests: FormRequest[] }) {
  const { params, update } = useUrlState();
  const { period, setPeriod } = useUrlPeriod();
  const selection = useSelection();
  const showToast = useToast();
  // STUB: changes live until the page is reloaded. BACKEND: send them to the API.
  const [requests, setRequests] = useState(initialRequests);
  const [removing, setRemoving] = useState<string[]>([]);
  const [isPeriodOpen, setIsPeriodOpen] = useState(false);
  /** Request whose status is being changed on a phone. */
  const [statusId, setStatusId] = useState<string | null>(null);
  /** Panel of «Масові дії» on a phone and its second step. */
  const [bulkSheet, setBulkSheet] = useState<'actions' | 'status' | null>(null);

  const search = params.get('q') ?? '';
  const tab = params.get('status') ?? '';
  const range = periodRange(period);
  const words = search.toLowerCase();
  const digits = search.replace(/\D/g, '');
  const found = requests
    .filter(({ state }) => !tab || state === tab)
    .filter(
      ({ id, name, phone, email }) =>
        !words ||
        `№${id} ${name} ${phone} ${email}`.toLowerCase().includes(words) ||
        (digits.length > 3 && phone.replace(/\D/g, '').includes(digits)),
    )
    .filter(({ createdAt }) => !range || (createdAt.slice(0, 10) >= range.from && createdAt.slice(0, 10) <= range.to));
  const { rows, pages } = usePagedRows(found);
  const pageIds = rows.map(({ id }) => id);

  const reset = () => update({ q: null, status: null, period: null, from: null, to: null });
  const setState = (ids: Iterable<string>, state: RequestState) => {
    const set = new Set(ids);
    setRequests((prev) => prev.map((request) => (set.has(request.id) ? { ...request, state } : request)));
  };
  function setSelectedState(state: RequestState) {
    setState(selection.ids, state);
    showToast(`Статус змінено на «${requestState(state).label}»`);
    selection.clear();
  }

  function remove() {
    setRequests((prev) => prev.filter(({ id }) => !removing.includes(id)));
    showToast(removing.length > 1 ? 'Заявки видалено' : 'Заявку видалено');
    setRemoving([]);
    selection.clear();
  }
  const removeSelected = () => setRemoving([...selection.ids]);
  const askSelection = () => showToast('Спочатку виберіть заявки', { tone: 'error' });
  const openBulk = () => (selection.count ? setBulkSheet('actions') : askSelection());

  const columns: Column<FormRequest>[] = [
    {
      key: 'name',
      title: 'Ім’я',
      width: 167,
      pin: 'left',
      className: 'pl-2.5',
      cell: ({ id, name, state, comments }) => (
        <EditLink href={`/requests/${id}`} className="block">
          <TwoLines
            title={
              <span className="flex items-center gap-2">
                <span className={state === 'new' ? 'truncate font-semibold' : 'truncate'}>{name}</span>
                {comments.length > 0 && <CommentMark />}
              </span>
            }
            note={`№${id}`}
          />
        </EditLink>
      ),
    },
    { key: 'phone', title: 'Телефон', width: 148, cell: ({ phone }) => <PhoneLink phone={phone} /> },
    {
      key: 'email',
      title: 'E-mail',
      width: 178,
      cell: ({ email }) => <span className="[overflow-wrap:anywhere]">{email || '—'}</span>,
    },
    { key: 'form', title: 'Форма', width: 145, cell: ({ form }) => <span className="whitespace-nowrap">{form}</span> },
    {
      key: 'page',
      title: 'Сторінка',
      width: 314,
      cell: ({ page }) => <PageLink href={page} className="line-clamp-2 text-12.5 leading-[15px]" />,
    },
    {
      key: 'date',
      title: 'Дата',
      width: 97,
      cell: ({ createdAt }) => <TwoLines title={formatDay(createdAt)} note={formatTime(createdAt)} />,
    },
    {
      key: 'status',
      title: 'Статус',
      width: 169,
      cell: ({ id, state }) => (
        <StatusSelect
          label={`Статус заявки №${id}`}
          options={REQUEST_STATES}
          value={state}
          onChange={(next) => setState([id], next)}
        />
      ),
    },
    {
      key: 'actions',
      title: <span className="sr-only">Дії</span>,
      width: 112,
      pin: 'right',
      className: 'pr-5',
      cell: ({ id }) => (
        <div className="flex justify-end gap-2">
          <IconButton icon="eye" label={`Переглянути №${id}`} href={`/requests/${id}`} />
          <IconButton icon="trash" tone="danger" label={`${TEXT.remove} №${id}`} onClick={() => setRemoving([id])} />
        </div>
      ),
    },
  ];

  return (
    <>
      <UrlTabs isCompact param="status" tabs={TABS} label="Статус заявки" />
      <div className="flex gap-2 lg:mt-0.5">
        <SearchField value={search} onChange={(q) => update({ q })} placeholder={SEARCH} className="max-lg:grow" />
        <div className="flex gap-2 max-lg:hidden">
          <PeriodFilter value={period} onChange={setPeriod} />
          {/* CLIENT: «Масові дії» with the change of the status are not in the design of this page */}
          {selection.count ? (
            <>
              <ActionMenu
                label={TEXT.bulkActions}
                actions={[
                  {
                    label: 'Змінити статус',
                    icon: 'refresh',
                    children: REQUEST_STATES.map(({ value, label, dot }) => ({
                      label,
                      dot,
                      onSelect: () => setSelectedState(value),
                    })),
                  },
                ]}
                trigger={(props) => (
                  <Button {...props} hasList>
                    {`${TEXT.bulkActions} (${selection.count})`}
                  </Button>
                )}
              />
              <SelectionActions onRemove={removeSelected} onClear={selection.clear} />
            </>
          ) : (
            <Button hasList onClick={askSelection}>
              {TEXT.bulkActions}
            </Button>
          )}
        </div>
        <IconButton
          icon="calendar"
          iconSize={18}
          label="Період"
          onClick={() => setIsPeriodOpen(true)}
          className="lg:hidden"
        />
      </div>
      <FilterChips
        chips={range ? [{ key: 'period', label: periodLabel(period), onRemove: () => setPeriod({ preset: '' }) }] : []}
        onReset={reset}
      />
      {rows.length > 0 && (
        <div className="flex items-center gap-2 lg:hidden">
          <Checkbox
            checked={pageIds.every(selection.has)}
            onChange={() => selection.toggleAll(pageIds)}
            className="grow gap-2.5"
          >
            <span className="text-14 font-medium text-ink">{TEXT.selectAll}</span>
          </Checkbox>
          <Button hasList onClick={openBulk}>
            {TEXT.bulkActions}
          </Button>
        </div>
      )}

      <DataTable
        label="Заявки з форм"
        columns={columns}
        rows={rows}
        rowId={({ id }) => id}
        rowName={({ id }) => `№${id}`}
        rowHeight={58}
        selection={selection}
        className="lg:mt-0.5"
        empty={
          <EmptyState
            action={
              <Button variant="secondary" onClick={reset}>
                {TEXT.resetFilters}
              </Button>
            }
          />
        }
        card={(request) => (
          <MobileCard
            href={`/requests/${request.id}`}
            title={`№${request.id}`}
            mark={request.comments.length > 0 && <CommentMark />}
            status={
              <StatusButton
                isLarge
                status={requestState(request.state)}
                label={`Статус заявки №${request.id}`}
                onClick={() => setStatusId(request.id)}
              />
            }
            note={formatMoment(request.createdAt, ', ')}
            isSelected={selection.has(request.id)}
            onSelect={() => selection.toggle(request.id)}
            rows={[
              { label: 'Ім’я', value: <EditLink href={`/requests/${request.id}`}>{request.name}</EditLink> },
              { label: 'Телефон', value: <PhoneLink phone={request.phone} /> },
              { label: 'Форма', value: request.form },
              { label: 'E-mail', value: request.email || '—' },
              { label: 'Сторінка', value: <PageLink href={request.page} />, isStacked: true },
            ]}
            actions={
              <>
                <Button variant="secondary" icon="eye" href={`/requests/${request.id}`} className="grow">
                  Переглянути
                </Button>
                <IconButton
                  icon="trash"
                  iconSize={18}
                  tone="danger"
                  label={`${TEXT.remove} №${request.id}`}
                  onClick={() => setRemoving([request.id])}
                />
              </>
            }
          />
        )}
      />
      <Pagination {...pages} selected={selection.count} />

      <SelectionBar count={selection.count} onRemove={removeSelected} onClear={selection.clear}>
        <Button hasList onClick={openBulk}>
          {TEXT.bulkActions}
        </Button>
      </SelectionBar>
      <PeriodSheet isOpen={isPeriodOpen} onClose={() => setIsPeriodOpen(false)} value={period} onChange={setPeriod} />
      <BottomSheet isOpen={statusId !== null} onClose={() => setStatusId(null)} title={`Статус заявки №${statusId}`}>
        <SheetOptions
          options={REQUEST_STATES}
          value={requests.find(({ id }) => id === statusId)?.state}
          onSelect={(state) => {
            if (statusId) setState([statusId], state);
            setStatusId(null);
          }}
        />
      </BottomSheet>
      <BottomSheet
        isOpen={bulkSheet !== null}
        onClose={() => setBulkSheet(null)}
        title={bulkSheet === 'status' ? 'Змінити статус' : `${TEXT.bulkActions}, вибрано ${selection.count}`}
      >
        {bulkSheet === 'status' ? (
          <SheetOptions
            options={REQUEST_STATES}
            onSelect={(state) => {
              setSelectedState(state);
              setBulkSheet(null);
            }}
          />
        ) : (
          <SheetActions
            actions={[
              { label: 'Змінити статус', icon: 'refresh', hasNext: true, onSelect: () => setBulkSheet('status') },
            ]}
          />
        )}
      </BottomSheet>
      <ConfirmModal
        isOpen={removing.length > 0}
        onClose={() => setRemoving([])}
        onConfirm={remove}
        title={removing.length > 1 ? 'Видалити заявки?' : 'Видалити заявку?'}
        text={
          removing.length > 1
            ? `Вибрано ${plural(removing.length, REQUEST_WORDS)}.\nВідновити їх буде неможливо.`
            : 'Відновити її буде неможливо.'
        }
      />
    </>
  );
}
