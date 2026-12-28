'use client';

import { useState, type ReactNode } from 'react';
import { Icon } from '@/components/icons/Icon';
import { Badge, TranslationBadges } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { DataTable } from '@/components/ui/DataTable';
import { DragHandle } from '@/components/ui/DragHandle';
import { DuplicateButton } from '@/components/ui/DuplicateButton';
import { EmptyState } from '@/components/ui/EmptyState';
import { FilterSelect, SearchField, SelectionActions } from '@/components/ui/Filters';
import { FilterSheet } from '@/components/ui/FilterSheet';
import { IconButton } from '@/components/ui/IconButton';
import { MobileCard } from '@/components/ui/MobileCard';
import type { Option } from '@/components/ui/OptionList';
import { PageHead } from '@/components/ui/PageHead';
import { SelectionBar } from '@/components/ui/SelectionBar';
import { UrlTabs } from '@/components/ui/Tabs';
import { useToast } from '@/components/ui/Toasts';
import { Toggle } from '@/components/ui/Toggle';
import { TEXT } from '@/config/texts';
import { useDragSort } from '@/hooks/useDragSort';
import { useSelection } from '@/hooks/useSelection';
import { useUrlState } from '@/hooks/useUrlState';
import { translatedCodes } from '@/lib/catalogOptions';
import { copyRecord, type CatalogRecord } from '@/lib/catalogRecord';
import { cn } from '@/lib/cn';
import { moveTo, patchItem } from '@/lib/list';
import { pageCrumbs } from '@/lib/menu';
import type { Column } from '@/types/table';

export type ListWords = {
  add: string;
  search: string;
  /** «Видалити характеристику» — the name follows. */
  remove: string;
  /** One record and several: «Характеристику скопійовано», «Характеристики скопійовано». */
  copied: [string, string];
  removed: [string, string];
  /** «Спочатку виберіть характеристики» */
  choose: string;
};

type RecordsListProps<Item extends CatalogRecord> = {
  href: string;
  title: string;
  text?: ReactNode;
  words: ListWords;
  initialItems: Item[];
  /** Tab «Чернетки». */
  hasDrafts?: boolean;
  filter?: { key: string; title: string; options: Option[]; test: (item: Item, value: string) => boolean };
  /** Picture before the name: the logo of a brand. */
  logo?: { title: string; cell: (item: Item) => ReactNode };
  /** Columns between the name and the translation. */
  columns: Column<Item>[];
  /** Width of the translation column, px. */
  translationWidth: number;
  rowHeight: number;
  cardRows: (item: Item) => { label: string; value: ReactNode; isStacked?: boolean }[];
  /** Fields of a copy that must be unique. */
  patchCopy?: (item: Item, number: number) => Partial<Item>;
};

const isOn = ({ isActive }: CatalogRecord) => isActive;
const isOff = ({ isActive, isDraft }: CatalogRecord) => !isActive && !isDraft;
const isDraftOnly = ({ isDraft }: CatalogRecord) => Boolean(isDraft);
const IN_TAB: Partial<Record<string, (item: CatalogRecord) => boolean>> = {
  on: isOn,
  off: isOff,
  draft: isDraftOnly,
};

/** List of attributes, options or brands: tabs, search, order by dragging, copies and deletion. */
export function RecordsList<Item extends CatalogRecord>({
  href,
  title,
  text,
  words,
  initialItems,
  hasDrafts,
  filter,
  logo,
  columns: middle,
  translationWidth,
  rowHeight,
  cardRows,
  patchCopy,
}: RecordsListProps<Item>) {
  const showToast = useToast();
  const selection = useSelection();
  const { params, update } = useUrlState();
  // STUB: changes live until the page is reloaded. BACKEND: send them to the API.
  const [items, setItems] = useState(initialItems);
  const [removing, setRemoving] = useState<Item[]>([]);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const sort = useDragSort((id, overId) => setItems((prev) => moveTo(prev, id, overId)));

  const search = params.get('q') ?? '';
  const inTab = IN_TAB[params.get('status') ?? ''];
  const filterValue = (filter && params.get(filter.key)) ?? '';
  const rows = items.filter(
    (item) =>
      item.name.uk.toLowerCase().includes(search.toLowerCase()) &&
      (!inTab || inTab(item)) &&
      (!filter || !filterValue || filter.test(item, filterValue)),
  );
  const ids = rows.map(({ id }) => id);
  const resetFilters = () => update({ q: null, status: null, ...(filter && { [filter.key]: null }) });

  const count = (test: (item: CatalogRecord) => boolean) => items.filter(test).length;
  const tabs = [
    { value: '', label: `Усі (${items.length})` },
    { value: 'on', label: `Увімкнені (${count(isOn)})` },
    { value: 'off', label: `Вимкнені (${count(isOff)})` },
    ...(hasDrafts ? [{ value: 'draft', label: `Чернетки (${count(isDraftOnly)})` }] : []),
  ];

  function duplicate() {
    if (!selection.count) return showToast(words.choose, { tone: 'error' });
    setItems((prev) =>
      prev.flatMap((item) => {
        if (!selection.has(item.id)) return [item];
        const { copy, number } = copyRecord(item, prev);
        return [item, { ...copy, ...patchCopy?.(item, number) }];
      }),
    );
    showToast(words.copied[selection.count > 1 ? 1 : 0]);
    selection.clear();
  }

  function remove() {
    setItems((prev) => prev.filter((item) => !removing.includes(item)));
    showToast(words.removed[removing.length > 1 ? 1 : 0]);
    setRemoving([]);
    selection.clear();
  }
  const askRemove = () => setRemoving(items.filter(({ id }) => selection.has(id)));

  const handle = ({ id, name }: Item, className?: string) => (
    <DragHandle name={name.uk} {...sort.handleProps(id)} className={className} />
  );
  const draft = ({ isDraft }: Item) =>
    isDraft && (
      <Badge tone="draft" className="max-lg:h-[23px] max-lg:text-12">
        Чернетка
      </Badge>
    );
  const toggle = (item: Item) => (
    <Toggle
      isOn={item.isActive}
      ariaLabel={`Показувати на сайті: ${item.name.uk}`}
      onChange={(isActive) =>
        setItems((prev) =>
          patchItem<Item>(prev, item.id, { isActive, isDraft: isActive ? false : item.isDraft } as Partial<Item>),
        )
      }
    />
  );
  const buttons = (item: Item) => (
    <>
      <IconButton icon="pencil" label={`Редагувати «${item.name.uk}»`} href={`${href}/${item.id}`} />
      <IconButton
        icon="trash"
        tone="danger"
        label={`${TEXT.remove} «${item.name.uk}»`}
        onClick={() => setRemoving([item])}
      />
    </>
  );
  const translation = ({ name }: Item) => <TranslationBadges translated={translatedCodes(name)} />;

  const columns: Column<Item>[] = [
    {
      key: 'drag',
      title: <span className="sr-only">Порядок</span>,
      width: 54,
      pin: 'left',
      className: '!pl-1.5',
      cell: (item) => handle(item),
    },
    ...(logo ? [{ key: 'logo', title: logo.title, width: 120, pin: 'left' as const, cell: logo.cell }] : []),
    {
      key: 'name',
      title: 'Назва',
      width: 200,
      pin: 'left',
      isFluid: true,
      cell: (item) => (
        <div className="flex flex-col items-start gap-0.5">
          <span className={cn('font-medium leading-[16px]', isOff(item) && 'text-ink-secondary')}>{item.name.uk}</span>
          {draft(item)}
        </div>
      ),
    },
    ...middle,
    { key: 'translation', title: 'Переклад', width: translationWidth, cell: translation },
    { key: 'status', title: 'Статус', width: 70, pin: 'right', className: 'pr-0', cell: toggle },
    {
      key: 'actions',
      title: <span className="sr-only">Дії</span>,
      width: 113,
      pin: 'right',
      className: 'pr-5',
      cell: (item) => <div className="flex justify-end gap-2">{buttons(item)}</div>,
    },
  ];

  return (
    <>
      <PageHead
        isTight
        hasMobileText
        crumbs={pageCrumbs(href)}
        title={title}
        text={text}
        actions={
          <>
            <DuplicateButton isActive={selection.count > 0} onClick={duplicate} />
            <Button href={`${href}/new`} icon="plus">
              {words.add}
            </Button>
          </>
        }
      />
      <UrlTabs param="status" tabs={tabs} label="Стан" />
      <div className="flex flex-wrap items-center gap-2">
        <SearchField
          value={search}
          onChange={(q) => update({ q })}
          placeholder={words.search}
          className="w-[300px] max-lg:w-auto max-lg:grow"
        />
        {filter && (
          <>
            <span className="max-lg:hidden">
              <FilterSelect
                title={filter.title}
                options={filter.options}
                value={filterValue}
                onChange={(value) => update({ [filter.key]: value })}
              />
            </span>
            <span className="lg:hidden">
              <IconButton icon="filters" iconSize={18} label={TEXT.filters} onClick={() => setIsFilterOpen(true)} />
            </span>
          </>
        )}
        {selection.count > 0 && (
          <div className="flex gap-2 max-lg:hidden">
            <SelectionActions onRemove={askRemove} onClear={selection.clear} />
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
        <Button href={`${href}/new`} aria-label={words.add} className="w-11 !px-0">
          <Icon name="plus" size={20} stroke={1.5} />
        </Button>
      </div>

      <DataTable
        isRoomy
        label={title}
        columns={columns}
        rows={rows}
        rowId={({ id }) => id}
        rowName={({ name }) => name.uk}
        rowHeight={rowHeight}
        rowProps={({ id }) => sort.rowProps(id)}
        selection={selection}
        empty={
          <EmptyState
            action={
              <Button variant="secondary" onClick={resetFilters}>
                {TEXT.resetFilters}
              </Button>
            }
          />
        }
        card={(item) => (
          <MobileCard
            title={item.name.uk}
            heading={<span className={cn(isOff(item) && 'text-ink-secondary')}>{item.name.uk}</span>}
            handle={!logo && handle(item)}
            logo={logo?.cell(item)}
            mark={draft(item)}
            isSelected={selection.has(item.id)}
            onSelect={() => selection.toggle(item.id)}
            rows={[...cardRows(item), { label: 'Переклад', value: translation(item) }]}
            actions={
              <>
                <span className="flex grow">{toggle(item)}</span>
                {buttons(item)}
              </>
            }
          />
        )}
      />

      <SelectionBar count={selection.count} onRemove={askRemove} onClear={selection.clear}>
        <Button icon="copy" onClick={duplicate}>
          Дублювати
        </Button>
      </SelectionBar>
      {filter && (
        <FilterSheet
          isOpen={isFilterOpen}
          onClose={() => setIsFilterOpen(false)}
          filters={[{ key: filter.key, title: filter.title, value: filterValue, options: filter.options }]}
          found={rows.length}
          onFilter={update}
        />
      )}
      <ConfirmModal
        isOpen={removing.length > 0}
        onClose={() => setRemoving([])}
        onConfirm={remove}
        title={
          removing.length > 1
            ? `Видалити вибрані записи: ${removing.length}?`
            : `${words.remove} «${removing[0]?.name.uk ?? ''}»?`
        }
      />
    </>
  );
}
