'use client';

import { useState } from 'react';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DataTable } from '@/components/ui/DataTable';
import { DragHandle } from '@/components/ui/DragHandle';
import { EditLink } from '@/components/ui/EditLink';
import { EmptyState } from '@/components/ui/EmptyState';
import { FilterSelect, SearchField } from '@/components/ui/Filters';
import { FilterSheet } from '@/components/ui/FilterSheet';
import { IconButton } from '@/components/ui/IconButton';
import type { Option } from '@/components/ui/OptionList';
import { PageHead } from '@/components/ui/PageHead';
import { Select } from '@/components/ui/Select';
import { UrlTabs } from '@/components/ui/Tabs';
import { useToast } from '@/components/ui/Toasts';
import { Toggle } from '@/components/ui/Toggle';
import { ValueTag } from '@/components/ui/ValueTag';
import { TEXT } from '@/config/texts';
import { useDragSort } from '@/hooks/useDragSort';
import { useUrlState } from '@/hooks/useUrlState';
import { cn } from '@/lib/cn';
import { moveTo, patchItem } from '@/lib/list';
import { pageCrumbs } from '@/lib/menu';
import type { Category } from '@/types/catalog';
import type { CatalogFilter, FilterSource, FilterView } from '@/types/filters';
import type { Column } from '@/types/table';

const VIEWS: Option<FilterView>[] = [
  { value: 'range', label: 'Повзунок від і до' },
  { value: 'check', label: 'Прапорець' },
  { value: 'select', label: 'Список' },
  { value: 'buttons', label: 'Кнопки' },
  { value: 'colors', label: 'Кольорові кружечки' },
];
const SOURCES: Record<FilterSource, { label: string; tone: BadgeTone }> = {
  base: { label: 'Основний', tone: 'accent' },
  attribute: { label: 'Характеристика', tone: 'quiet' },
  option: { label: 'Опція', tone: 'info' },
};
const SOURCE_OPTIONS: Option[] = [
  { value: '', label: 'Усі' },
  ...Object.entries(SOURCES).map(([value, { label }]) => ({ value, label })),
];

type FiltersTableProps = {
  initialFilters: CatalogFilter[];
  /** STUB: filters that the synchronization finds. */
  found: CatalogFilter[];
  categories: Category[];
};

/** Filters of the shop catalogue. They are not created by hand: «Синхронізація» takes them from attributes and options. */
export function FiltersTable({ initialFilters, found, categories }: FiltersTableProps) {
  const showToast = useToast();
  const { params, update } = useUrlState();
  // STUB: changes live until the page is reloaded. BACKEND: send them to the API.
  const [filters, setFilters] = useState(initialFilters);
  const [newIds, setNewIds] = useState<ReadonlySet<string>>(new Set());
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const sort = useDragSort((id, overId) => setFilters((prev) => moveTo(prev, id, overId)));

  const search = params.get('q') ?? '';
  const status = params.get('status') ?? '';
  const category = params.get('category') ?? '';
  const source = params.get('source') ?? '';
  const rows = filters.filter(
    (filter) =>
      filter.name.toLowerCase().includes(search.toLowerCase()) &&
      (!status || filter.isActive === (status === 'on')) &&
      (!source || filter.source === source) &&
      (!category || !filter.categories.length || filter.categories.includes(category)),
  );
  const resetFilters = () => update({ q: null, status: null, category: null, source: null });

  const active = filters.filter(({ isActive }) => isActive).length;
  const tabs = [
    { value: '', label: `Усі (${filters.length})` },
    { value: 'on', label: `Увімкнені (${active})` },
    { value: 'off', label: `Вимкнені (${filters.length - active})` },
  ];
  const categoryOptions = [
    { value: '', label: 'Усі' },
    ...categories.filter(({ parentId }) => !parentId).map(({ id, name }) => ({ value: id, label: name.uk })),
  ];
  const categoryName = (id: string) => categories.find((item) => item.id === id)?.name.uk ?? '—';

  // BACKEND: the server compares the filters with the attributes and options and returns the new ones.
  function synchronize() {
    const fresh = found.filter(({ id }) => filters.every((filter) => filter.id !== id));
    setFilters([...fresh, ...filters]);
    setNewIds(new Set(fresh.map(({ id }) => id)));
    showToast('Фільтри синхронізовано', { note: `Додано нових: ${fresh.length}` });
  }
  const syncButton = (className?: string) => (
    <Button icon="refresh" onClick={synchronize} className={className}>
      Синхронізація
    </Button>
  );

  const change = (id: string, values: Partial<CatalogFilter>) => setFilters((prev) => patchItem(prev, id, values));
  const handle = ({ id, name }: CatalogFilter) => <DragHandle name={name} {...sort.handleProps(id)} />;
  /** A filter has no page of its own: its name opens the attribute or the option it comes from. */
  const filterName = ({ id, name, source, isActive }: CatalogFilter) => {
    const className = cn(!isActive && !newIds.has(id) && 'text-ink-secondary');
    if (source === 'base') return <span className={className}>{name}</span>;
    return (
      <EditLink href={`/products/${source === 'option' ? 'options' : 'attributes'}/${id}`} className={className}>
        {name}
      </EditLink>
    );
  };
  const newBadge = ({ id }: CatalogFilter) => newIds.has(id) && <Badge tone="new">Новий</Badge>;
  const sourceBadge = (filter: CatalogFilter) => (
    <Badge tone={SOURCES[filter.source].tone} className="!h-5 max-lg:!h-[23px] max-lg:text-12.5">
      {SOURCES[filter.source].label}
    </Badge>
  );
  const toggle = ({ id, name, isActive }: CatalogFilter) => (
    <Toggle
      isOn={isActive}
      ariaLabel={`Показувати на сайті: ${name}`}
      onChange={(isOn) => change(id, { isActive: isOn })}
    />
  );
  const tags = (filter: CatalogFilter) => (
    <span className="flex flex-wrap gap-2 max-lg:justify-end max-lg:gap-1.5">
      {filter.categories.length ? (
        filter.categories.map((id) => <ValueTag key={id}>{categoryName(id)}</ValueTag>)
      ) : (
        <ValueTag>Усі категорії</ValueTag>
      )}
    </span>
  );

  const columns: Column<CatalogFilter>[] = [
    {
      key: 'drag',
      title: <span className="sr-only">Порядок</span>,
      width: 59,
      pin: 'left',
      className: '!pl-[21px]',
      cell: handle,
    },
    {
      key: 'name',
      title: 'Фільтр',
      width: 200,
      pin: 'left',
      isFluid: true,
      cell: (filter) => (
        <span className="flex items-center gap-2">
          <span className="font-medium">{filterName(filter)}</span>
          {newBadge(filter)}
        </span>
      ),
    },
    { key: 'source', title: 'Джерело', width: 190, cell: sourceBadge },
    {
      key: 'view',
      title: 'Вигляд на сайті',
      width: 230,
      cell: ({ id, name, view }) => (
        <Select
          isSmall
          ariaLabel={`Вигляд на сайті, ${name}`}
          options={VIEWS}
          value={view}
          onChange={(next) => change(id, { view: next })}
          className="w-[205px]"
        />
      ),
    },
    { key: 'categories', title: 'Категорії', width: 460, cell: tags },
    { key: 'status', title: 'Статус', width: 91, pin: 'right', className: 'pr-0', cell: toggle },
  ];

  return (
    <>
      <PageHead
        isTight
        hasMobileText
        crumbs={pageCrumbs('/products/filters')}
        title="Фільтри"
        text="Синхронізація додає фільтри з характеристик та опцій. Порядок змінюється перетягуванням."
        actions={syncButton()}
      />
      {syncButton('lg:hidden')}
      <UrlTabs param="status" tabs={tabs} label="Стан фільтра" />
      <div className="flex flex-wrap items-center gap-2">
        <SearchField
          value={search}
          onChange={(q) => update({ q })}
          placeholder="Назва фільтра"
          className="max-lg:grow"
        />
        <div className="flex gap-2 max-lg:hidden">
          <FilterSelect
            title="Категорія"
            options={categoryOptions}
            value={category}
            onChange={(value) => update({ category: value })}
          />
          <FilterSelect
            title="Джерело"
            options={SOURCE_OPTIONS}
            value={source}
            onChange={(value) => update({ source: value })}
          />
        </div>
        <span className="lg:hidden">
          <IconButton icon="filters" iconSize={18} label={TEXT.filters} onClick={() => setIsSheetOpen(true)} />
        </span>
      </div>
      <DataTable
        label="Фільтри"
        columns={columns}
        rows={rows}
        rowId={({ id }) => id}
        rowName={({ name }) => name}
        rowHeight={54}
        rowProps={({ id }) => sort.rowProps(id)}
        isMarked={({ id }) => newIds.has(id)}
        empty={
          <EmptyState
            action={
              <Button variant="secondary" onClick={resetFilters}>
                {TEXT.resetFilters}
              </Button>
            }
          />
        }
        card={(filter) => (
          <article
            className={cn(
              'filter-card flex flex-col gap-2.5 rounded-12 border p-3.5 pb-[22px]',
              newIds.has(filter.id) ? 'border-accent bg-row-selected' : 'border-line bg-white',
            )}
          >
            <div className="flex items-center gap-2.5">
              {handle(filter)}
              <h2 className="min-w-0 grow text-16 font-semibold leading-[20px]">{filterName(filter)}</h2>
              {newBadge(filter)}
              {sourceBadge(filter)}
              {toggle(filter)}
            </div>
            <Select
              label="Вигляд на сайті"
              sheetTitle="Вигляд на сайті"
              options={VIEWS}
              value={filter.view}
              onChange={(view) => change(filter.id, { view })}
            />
            <div className="mt-0.5 flex justify-between gap-3 border-t border-line pt-[9px]">
              <span className="text-13 leading-[18px] text-ink-secondary">Категорії</span>
              {tags(filter)}
            </div>
          </article>
        )}
      />
      <FilterSheet
        isOpen={isSheetOpen}
        onClose={() => setIsSheetOpen(false)}
        filters={[
          { key: 'category', title: 'Категорія', value: category, options: categoryOptions },
          { key: 'source', title: 'Джерело', value: source, options: SOURCE_OPTIONS },
        ]}
        found={rows.length}
        onFilter={update}
      />
    </>
  );
}
