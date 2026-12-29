'use client';

import { useState } from 'react';
import { Icon } from '@/components/icons/Icon';
import { StatusButton, StatusSelect } from '@/components/ui/Badge';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { DataTable } from '@/components/ui/DataTable';
import { DuplicateButton } from '@/components/ui/DuplicateButton';
import { EditLink } from '@/components/ui/EditLink';
import { EmptyState } from '@/components/ui/EmptyState';
import { FilterSelect, SearchField, SelectionActions } from '@/components/ui/Filters';
import { FilterSheet } from '@/components/ui/FilterSheet';
import { IconButton } from '@/components/ui/IconButton';
import { MobileCard } from '@/components/ui/MobileCard';
import { PageHead } from '@/components/ui/PageHead';
import { PeriodFilter, PeriodSheet, periodRange } from '@/components/ui/PeriodFilter';
import { ProductPhoto } from '@/components/ui/ProductPhoto';
import { SelectionBar } from '@/components/ui/SelectionBar';
import { SheetOptions } from '@/components/ui/SheetList';
import { Stars } from '@/components/ui/Stars';
import { UrlTabs } from '@/components/ui/Tabs';
import { useToast } from '@/components/ui/Toasts';
import { SETTINGS } from '@/config/settings';
import { TEXT } from '@/config/texts';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useSelection } from '@/hooks/useSelection';
import { useUrlPeriod } from '@/hooks/useUrlPeriod';
import { useUrlState } from '@/hooks/useUrlState';
import { formatDate } from '@/lib/dates';
import { patchItem } from '@/lib/list';
import { pageCrumbs } from '@/lib/menu';
import { copyNames } from '@/lib/productForm';
import { RATINGS, REVIEW_STATES, reviewState } from '@/lib/reviewOptions';
import type { ReviewRow, ReviewState } from '@/types/reviews';
import type { Column } from '@/types/table';
import { ReviewDetails } from './ReviewDetails';

const LIST = '/products/reviews';

/** Reviews of products: the row opens to show the text, the photos and the answer. */
export function ReviewsTable({ initialReviews }: { initialReviews: ReviewRow[] }) {
  const showToast = useToast();
  const selection = useSelection();
  const { params, update } = useUrlState();
  const { period, setPeriod } = useUrlPeriod();
  // STUB: changes live until the page is reloaded. BACKEND: send them to the API.
  const [reviews, setReviews] = useState(initialReviews);
  const [opened, setOpened] = useState<ReadonlySet<string>>(new Set());
  const [removing, setRemoving] = useState<ReviewRow[]>([]);
  const [sheet, setSheet] = useState<'filters' | 'period'>();
  /** Review whose status is being changed on a phone. */
  const [statusId, setStatusId] = useState<string>();

  const isPhone = useMediaQuery(`(max-width: ${SETTINGS.breakpointLg - 1}px)`);
  const search = params.get('q') ?? '';
  const tab = params.get('status') ?? '';
  const rating = params.get('rating') ?? '';
  const range = periodRange(period);
  const words = search.trim().toLowerCase();
  const rows = reviews.filter(
    ({ name, product, state, rating: stars, date }) =>
      `${name} ${product.name}`.toLowerCase().includes(words) &&
      (!tab || state === tab) &&
      (!rating || String(stars) === rating) &&
      (!range || (date >= range.from && date <= range.to)),
  );
  const ids = rows.map(({ id }) => id);
  const reset = () => update({ q: null, status: null, rating: null, period: null, from: null, to: null });
  const waiting = reviews.filter(({ state }) => state === 'moderation').length;
  const tabs = [
    { value: '', label: 'Усі' },
    { value: 'moderation', label: `На модерації (${waiting})` },
    { value: 'approved', label: 'Схвалені' },
    { value: 'rejected', label: 'Відхилені' },
  ];

  function setState(id: string, state: ReviewState) {
    if (reviews.find((review) => review.id === id)?.state === state) return;
    setReviews((prev) => patchItem(prev, id, { state }));
    showToast(reviewState(state).message);
  }

  function toggle(id: string) {
    const next = new Set(opened);
    if (!next.delete(id)) next.add(id);
    setOpened(next);
  }

  function duplicate() {
    if (!selection.count) return showToast('Спочатку виберіть відгуки', { tone: 'error' });
    setReviews((prev) =>
      prev.flatMap((review) => {
        if (!selection.has(review.id)) return [review];
        const { name, code } = copyNames(
          review.name,
          review.id,
          prev.map(({ id }) => id),
        );
        return [review, { ...review, id: code, name, state: 'moderation' }];
      }),
    );
    showToast(selection.count > 1 ? 'Відгуки скопійовано' : 'Відгук скопійовано');
    selection.clear();
  }

  function remove() {
    setReviews((prev) => prev.filter((review) => !removing.includes(review)));
    showToast(removing.length > 1 ? 'Відгуки видалено' : 'Відгук видалено');
    setRemoving([]);
    selection.clear();
  }
  const askRemove = () => setRemoving(reviews.filter(({ id }) => selection.has(id)));

  const buttons = (review: ReviewRow) => (
    <>
      <IconButton icon="pencil" label={`Редагувати: ${review.name}`} href={`${LIST}/${review.id}`} />
      <IconButton
        icon="trash"
        tone="danger"
        label={`${TEXT.remove}: ${review.name}`}
        onClick={() => setRemoving([review])}
      />
    </>
  );

  const columns: Column<ReviewRow>[] = [
    {
      key: 'name',
      title: 'Покупець',
      width: 234,
      pin: 'left',
      className: '!pl-1',
      cell: ({ id, name }) => (
        <EditLink href={`${LIST}/${id}`} className="font-medium">
          {name}
        </EditLink>
      ),
    },
    {
      key: 'product',
      title: 'Товар',
      width: 340,
      isFluid: true,
      cell: ({ id, product }) => (
        <EditLink href={`${LIST}/${id}`} className="flex items-center gap-2">
          <ProductPhoto photo={product.photo} size={40} />
          <span className="min-w-0 truncate">{product.name}</span>
        </EditLink>
      ),
    },
    { key: 'rating', title: 'Оцінка', width: 160, cell: ({ rating: stars }) => <Stars value={stars} /> },
    { key: 'date', title: 'Дата', width: 130, cell: ({ date }) => formatDate(date) },
    {
      key: 'status',
      title: 'Статус',
      width: 220,
      cell: ({ id, name, state }) => (
        <StatusSelect
          label={`Статус відгуку, ${name}`}
          options={REVIEW_STATES}
          value={state}
          onChange={(next) => setState(id, next)}
        />
      ),
    },
    {
      key: 'actions',
      title: <span className="sr-only">Дії</span>,
      width: 184,
      pin: 'right',
      className: 'pr-5',
      cell: (review) => {
        const isOpened = opened.has(review.id);
        return (
          <div className="flex justify-end gap-2">
            <IconButton
              icon={isOpened ? 'chevronUp' : 'chevronDown'}
              isPressed={isOpened}
              label={`${isOpened ? 'Сховати' : 'Показати'} відгук: ${review.name}`}
              aria-expanded={isOpened}
              onClick={() => toggle(review.id)}
              className="!w-16"
            />
            {buttons(review)}
          </div>
        );
      },
    },
  ];

  return (
    <>
      <PageHead
        isTight
        hasMobileText
        crumbs={pageCrumbs(LIST)}
        title="Відгуки"
        text="На сайті видно тільки схвалені відгуки."
        actions={
          <>
            <DuplicateButton isActive={selection.count > 0} onClick={duplicate} />
            <Button href={`${LIST}/new`} icon="plus">
              Додати відгук
            </Button>
          </>
        }
      />
      <UrlTabs param="status" tabs={tabs} label="Статус відгуку" />
      <div className="flex flex-wrap items-center gap-2">
        <SearchField
          value={search}
          onChange={(q) => update({ q })}
          placeholder={isPhone ? 'Товар або покупець' : 'Товар або ім’я покупця'}
          className="max-lg:grow"
        />
        <div className="flex gap-2 max-lg:hidden">
          <FilterSelect
            title="Оцінка"
            options={RATINGS}
            value={rating}
            onChange={(value) => update({ rating: value })}
          />
          <PeriodFilter value={period} onChange={setPeriod} />
          {selection.count > 0 && <SelectionActions onRemove={askRemove} onClear={selection.clear} />}
        </div>
        <div className="flex gap-2 lg:hidden">
          <IconButton icon="filters" iconSize={18} label={TEXT.filters} onClick={() => setSheet('filters')} />
          <IconButton icon="calendar" iconSize={18} label="Період" onClick={() => setSheet('period')} />
        </div>
      </div>
      <div className="flex items-center justify-between lg:hidden">
        <Checkbox
          checked={ids.length > 0 && ids.every(selection.has)}
          onChange={() => selection.toggleAll(ids)}
          className="gap-2.5"
        >
          <span className="text-14 font-medium text-ink">{TEXT.selectAll}</span>
        </Checkbox>
        <Button href={`${LIST}/new`} aria-label="Додати відгук" className="w-11 !px-0">
          <Icon name="plus" size={20} stroke={1.5} />
        </Button>
      </div>

      <DataTable
        isRoomy
        label="Відгуки"
        columns={columns}
        rows={rows}
        rowId={({ id }) => id}
        rowName={({ name }) => name}
        rowHeight={60}
        selection={selection}
        expanded={{ isRowPlain: true, ids: opened, render: (review) => <ReviewDetails review={review} /> }}
        empty={
          <EmptyState
            action={
              <Button variant="secondary" onClick={reset}>
                {TEXT.resetFilters}
              </Button>
            }
          />
        }
        card={(review) => {
          const isOpened = opened.has(review.id);
          return (
            <MobileCard
              href={`${LIST}/${review.id}`}
              title={review.name}
              status={
                <StatusButton
                  isLarge
                  status={reviewState(review.state)}
                  label={`Статус відгуку, ${review.name}`}
                  onClick={() => setStatusId(review.id)}
                />
              }
              note={
                <EditLink
                  href={`${LIST}/${review.id}`}
                  className="flex items-center gap-3 pt-2 text-14 font-medium leading-[17px] text-ink"
                >
                  <ProductPhoto photo={review.product.photo} size={44} />
                  {review.product.name}
                </EditLink>
              }
              isSelected={selection.has(review.id)}
              onSelect={() => selection.toggle(review.id)}
              rows={[
                { label: 'Оцінка', value: <Stars value={review.rating} /> },
                { label: 'Дата', value: formatDate(review.date) },
              ]}
              details={isOpened && <ReviewDetails review={review} />}
              actions={
                <>
                  <Button
                    variant="secondary"
                    aria-expanded={isOpened}
                    onClick={() => toggle(review.id)}
                    className="grow"
                  >
                    {isOpened ? 'Сховати' : 'Показати відгук'}
                    <Icon name={isOpened ? 'chevronUp' : 'chevronDown'} size={16} />
                  </Button>
                  {buttons(review)}
                </>
              }
            />
          );
        }}
      />

      <SelectionBar count={selection.count} onRemove={askRemove} onClear={selection.clear}>
        <Button icon="copy" onClick={duplicate}>
          Дублювати
        </Button>
      </SelectionBar>
      <FilterSheet
        isOpen={sheet === 'filters'}
        onClose={() => setSheet(undefined)}
        filters={[{ key: 'rating', title: 'Оцінка', value: rating, options: RATINGS }]}
        found={rows.length}
        onFilter={update}
      />
      <PeriodSheet
        isOpen={sheet === 'period'}
        onClose={() => setSheet(undefined)}
        value={period}
        onChange={setPeriod}
      />
      <BottomSheet isOpen={statusId !== undefined} onClose={() => setStatusId(undefined)} title="Статус відгуку">
        <SheetOptions
          options={REVIEW_STATES}
          value={reviews.find(({ id }) => id === statusId)?.state}
          onSelect={(state) => {
            if (statusId) setState(statusId, state);
            setStatusId(undefined);
          }}
        />
      </BottomSheet>
      <ConfirmModal
        isOpen={removing.length > 0}
        onClose={() => setRemoving([])}
        onConfirm={remove}
        title={
          removing.length > 1
            ? `Видалити вибрані записи: ${removing.length}?`
            : `Видалити відгук «${removing[0]?.name ?? ''}»?`
        }
      />
    </>
  );
}
