'use client';

import { Fragment, useMemo, useState } from 'react';
import { Icon } from '@/components/icons/Icon';
import type { IconName } from '@/components/icons/paths';
import { CategoryPicker } from '@/components/sections/categories/CategoryPicker';
import { ActionMenu } from '@/components/ui/ActionMenu';
import { Badge, TranslationBadges } from '@/components/ui/Badge';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { ColumnsMenu, useColumns, type ColumnChoice } from '@/components/ui/ColumnsMenu';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { DataTable, TwoLines } from '@/components/ui/DataTable';
import { DuplicateButton } from '@/components/ui/DuplicateButton';
import { EditLink } from '@/components/ui/EditLink';
import { EmptyState } from '@/components/ui/EmptyState';
import {
  FilterButton,
  FilterChips,
  FilterSelect,
  SearchField,
  SelectionActions,
  type Chip,
} from '@/components/ui/Filters';
import { FilterSheet } from '@/components/ui/FilterSheet';
import { IconButton } from '@/components/ui/IconButton';
import { MobileCard } from '@/components/ui/MobileCard';
import { PANEL } from '@/components/ui/OptionList';
import { PageHead } from '@/components/ui/PageHead';
import { Pagination } from '@/components/ui/Pagination';
import { Popover } from '@/components/ui/Popover';
import { ProductPhoto } from '@/components/ui/ProductPhoto';
import { SelectionBar } from '@/components/ui/SelectionBar';
import { SheetActions } from '@/components/ui/SheetList';
import { UrlTabs } from '@/components/ui/Tabs';
import { useToast } from '@/components/ui/Toasts';
import { Toggle } from '@/components/ui/Toggle';
import { TEXT } from '@/config/texts';
import { usePagedRows } from '@/hooks/usePagedRows';
import { useSelection } from '@/hooks/useSelection';
import { useUrlState } from '@/hooks/useUrlState';
import { PRICE_GROUPS, PRODUCT_WORDS, stockLabel, translatedCodes } from '@/lib/catalogOptions';
import { branchIds, chosenNames, toggleBranch } from '@/lib/categoryTree';
import { cn } from '@/lib/cn';
import { formatDay, formatTime } from '@/lib/dates';
import { plural } from '@/lib/format';
import { pageCrumbs } from '@/lib/menu';
import { copyNames } from '@/lib/productForm';
import type { CatalogProduct, Category } from '@/types/catalog';
import type { Column, Sort } from '@/types/table';
import { ProductPrice } from './ProductPrice';
import { CategoryWindow, QuantityWindow, SaleWindow, type SaleValues } from './ProductWindows';

const TABS = [
  { value: '', label: 'Усі' },
  { value: 'active', label: 'Активні' },
  { value: 'off', label: 'Вимкнені' },
  { value: 'draft', label: 'Чернетки' },
  { value: 'none', label: 'Немає в наявності' },
];
const IN_TAB: Record<string, (product: CatalogProduct) => boolean> = {
  active: ({ isActive }) => isActive,
  off: ({ isActive, isDraft }) => !isActive && !isDraft,
  draft: ({ isDraft }) => isDraft,
  none: ({ stock }) => stock === 0,
};
const STOCKS = [
  { value: '', label: 'Усі' },
  { value: 'yes', label: 'Є в наявності' },
  { value: 'no', label: 'Немає в наявності' },
];
// The design shows only «Акція: усі», the other two names are ours.
const SALES = [
  { value: '', label: 'Усі' },
  { value: 'yes', label: 'З акцією' },
  { value: 'no', label: 'Без акції' },
];
const COLUMNS: ColumnChoice[] = [
  { key: 'stock', title: 'Залишок' },
  { key: 'category', title: 'Головна категорія' },
  { key: 'translation', title: 'Переклад' },
  { key: 'brand', title: 'Бренд', isHidden: true },
  { key: 'price', title: 'Ціна' },
  { key: 'updated', title: 'Оновлено', isHidden: true },
];
const hasSale = ({ prices }: CatalogProduct) => Boolean(prices.retail.sale ?? prices.wholesale.sale);
const SORTS: Record<string, (product: CatalogProduct) => number> = {
  stock: ({ stock }) => stock,
  price: ({ prices: { retail } }) => retail.sale?.price ?? retail.value,
};

type WindowName = 'quantity' | 'add' | 'remove' | 'sale';
type BulkAction = { label: string; icon: IconName; hasNext?: boolean; onSelect: () => void };

function copyOf(product: CatalogProduct, all: CatalogProduct[]): CatalogProduct {
  const { name, code } = copyNames(
    product.name.uk,
    product.code,
    all.map((item) => item.code),
  );
  return { ...product, id: code, code, name: { ...product.name, uk: name } };
}

type ProductsTableProps = { initialProducts: CatalogProduct[]; categories: Category[] };

export function ProductsTable({ initialProducts, categories }: ProductsTableProps) {
  const { params, update, hrefWith } = useUrlState();
  const { pick } = useColumns(COLUMNS);
  const selection = useSelection();
  const showToast = useToast();
  // STUB: changes live until the page is reloaded. BACKEND: send them to the API.
  const [products, setProducts] = useState(initialProducts);
  const [removing, setRemoving] = useState<string[]>([]);
  const [opened, setOpened] = useState<WindowName | null>(null);
  const [sheet, setSheet] = useState<'filters' | 'bulk' | null>(null);

  const search = params.get('q') ?? '';
  const tab = params.get('status') ?? '';
  const stock = STOCKS.find(({ value }) => value === params.get('stock'))?.value ?? '';
  const sale = SALES.find(({ value }) => value === params.get('sale'))?.value ?? '';
  const categoryKey = params.get('category') ?? '';
  const chosen = toSet(categoryKey);
  const sortKey = params.get('sort') ?? '';
  const sort: Sort | undefined =
    sortKey in SORTS ? { key: sortKey, direction: params.get('dir') === 'desc' ? 'desc' : 'asc' } : undefined;
  const words = search.toLowerCase();

  const found = products.filter(
    (product) =>
      (!words || `${product.name.uk} ${product.code}`.toLowerCase().includes(words)) &&
      (!IN_TAB[tab] || IN_TAB[tab](product)) &&
      (!stock || product.stock > 0 === (stock === 'yes')) &&
      (!sale || hasSale(product) === (sale === 'yes')) &&
      (!chosen.size || product.categories.some((id) => chosen.has(id))),
  );
  if (sort) found.sort((a, b) => (SORTS[sort.key](a) - SORTS[sort.key](b)) * (sort.direction === 'asc' ? 1 : -1));
  const { rows, pages } = usePagedRows(found);
  const pageIds = rows.map(({ id }) => id);

  const counts = useMemo(
    () =>
      Object.fromEntries(
        categories.map(({ id }) => {
          const branch = new Set(branchIds(categories, id));
          return [id, products.filter((product) => product.categories.some((item) => branch.has(item))).length];
        }),
      ),
    [categories, products],
  );
  const categoryNames = chosenNames(categories, chosen);
  const categoryName = (id: string) => categories.find((category) => category.id === id)?.name.uk ?? '—';

  const chips: Chip[] = [];
  if (categoryNames.length) {
    chips.push({
      key: 'category',
      label: `Категорія: ${categoryNames.join(', ')}`,
      onRemove: () => update({ category: null }),
    });
  }
  if (stock) {
    chips.push({
      key: 'stock',
      label: `Наявність: ${labelOf(STOCKS, stock)}`,
      onRemove: () => update({ stock: null }),
    });
  }
  if (sale) {
    chips.push({ key: 'sale', label: `Акція: ${labelOf(SALES, sale)}`, onRemove: () => update({ sale: null }) });
  }
  const resetFilters = () => update({ q: null, status: null, category: null, stock: null, sale: null });

  const change = (ids: ReadonlySet<string>, patch: (product: CatalogProduct) => Partial<CatalogProduct>) =>
    setProducts((prev) => prev.map((product) => (ids.has(product.id) ? { ...product, ...patch(product) } : product)));

  /** Applies a change to the selected products and closes the window. */
  function applyToSelected(patch: (product: CatalogProduct) => Partial<CatalogProduct>, message: string) {
    change(selection.ids, patch);
    showToast(message);
    setOpened(null);
    selection.clear();
  }

  // A switched on product is no longer a draft.
  const switchTo = (isActive: boolean) => (product: CatalogProduct) => ({
    isActive,
    isDraft: isActive ? false : product.isDraft,
  });

  const setSale = ({ groups, percent, from, to }: SaleValues) =>
    applyToSelected(({ prices }) => {
      const next = { ...prices };
      for (const key of groups) {
        const { value } = prices[key];
        next[key] = { value, sale: { price: Math.round((value * (100 - percent)) / 100), from, to } };
      }
      return { prices: next };
    }, 'Акцію призначено');

  const clearSale = () =>
    applyToSelected(
      ({ prices: { retail, wholesale } }) => ({
        prices: { retail: { value: retail.value }, wholesale: { value: wholesale.value } },
      }),
      'Акцію знято',
    );

  function remove() {
    setProducts((prev) => prev.filter(({ id }) => !removing.includes(id)));
    showToast(removing.length > 1 ? 'Товари видалено' : 'Товар видалено');
    setRemoving([]);
    selection.clear();
  }

  const askSelection = () => showToast('Спочатку виберіть товари', { tone: 'error' });

  function duplicate() {
    if (!selection.count) return askSelection();
    setProducts((prev) =>
      prev.flatMap((product) => (selection.has(product.id) ? [product, copyOf(product, prev)] : [product])),
    );
    showToast(selection.count > 1 ? 'Товари скопійовано' : 'Товар скопійовано');
    selection.clear();
  }

  const actions: BulkAction[] = [
    { label: 'Увімкнути', icon: 'power', onSelect: () => applyToSelected(switchTo(true), 'Товари ввімкнено') },
    { label: 'Вимкнути', icon: 'powerOff', onSelect: () => applyToSelected(switchTo(false), 'Товари вимкнено') },
    { label: 'Змінити кількість', icon: 'hash', hasNext: true, onSelect: () => setOpened('quantity') },
    { label: 'Додати категорію', icon: 'folder', hasNext: true, onSelect: () => setOpened('add') },
    { label: 'Прибрати категорію', icon: 'minus', hasNext: true, onSelect: () => setOpened('remove') },
    { label: 'Призначити акцію', icon: 'tag', hasNext: true, onSelect: () => setOpened('sale') },
    { label: 'Зняти акцію', icon: 'close', onSelect: clearSale },
  ];
  const sheetActions: BulkAction[] = [...actions, { label: 'Дублювати вибрані', icon: 'copy', onSelect: duplicate }];
  const openBulk = () => (selection.count ? setSheet('bulk') : askSelection());

  const draftBadge = ({ isDraft }: CatalogProduct) => isDraft && <Badge tone="draft">Чернетка</Badge>;
  const toggle = (product: CatalogProduct) => (
    <Toggle
      isOn={product.isActive}
      ariaLabel={`Показувати на сайті: ${product.name.uk}`}
      onChange={(isOn) => change(new Set([product.id]), switchTo(isOn))}
    />
  );
  const buttons = (product: CatalogProduct) => (
    <>
      <IconButton icon="pencil" label={`Редагувати «${product.name.uk}»`} href={`/products/${product.id}`} />
      <IconButton
        icon="trash"
        tone="danger"
        label={`${TEXT.remove} «${product.name.uk}»`}
        onClick={() => setRemoving([product.id])}
      />
    </>
  );

  const columns: Column<CatalogProduct>[] = [
    {
      key: 'name',
      title: 'Товар',
      width: 361,
      pin: 'left',
      isFluid: true,
      className: '!pl-[11px]',
      cell: (product) => (
        <div className="flex items-center gap-2">
          <EditLink isExtra href={`/products/${product.id}`} className="shrink-0">
            <ProductPhoto photo={product.photo} size={40} />
          </EditLink>
          <div className="flex min-w-0 flex-col items-start">
            <EditLink href={`/products/${product.id}`} className="block">
              <span className="line-clamp-2 font-medium leading-[17px]">{product.name.uk}</span>
              <span className="block text-11.5 leading-[16px] text-ink-secondary">Код: {product.code}</span>
            </EditLink>
            {draftBadge(product)}
          </div>
        </div>
      ),
    },
    {
      key: 'stock',
      title: 'Залишок',
      width: 130,
      sortable: true,
      cell: (product) =>
        product.stock > 0 ? (
          <TwoLines title={stockLabel(product)} note={`${product.stock} шт.`} />
        ) : (
          <span className="block font-medium leading-[16px] text-danger">{stockLabel(product)}</span>
        ),
    },
    { key: 'category', title: 'Головна категорія', width: 160, cell: (product) => categoryName(product.categories[0]) },
    {
      key: 'translation',
      title: 'Переклад',
      width: 130,
      cell: ({ name }) => <TranslationBadges translated={translatedCodes(name)} />,
    },
    { key: 'brand', title: 'Бренд', width: 130, cell: ({ brand }) => brand },
    {
      key: 'price',
      title: 'Ціна',
      width: 290,
      sortable: true,
      cell: ({ prices }) => (
        <div className="grid auto-rows-[20px] grid-cols-[minmax(54px,auto)_1fr] items-center gap-x-2">
          {PRICE_GROUPS.map(({ key, title }) => (
            <Fragment key={key}>
              <span className="text-12 text-ink-secondary">{title}</span>
              <ProductPrice price={prices[key]} />
            </Fragment>
          ))}
        </div>
      ),
    },
    {
      key: 'updated',
      title: 'Оновлено',
      width: 110,
      cell: ({ updatedAt }) => <TwoLines title={formatDay(updatedAt)} note={formatTime(updatedAt)} />,
    },
    { key: 'status', title: 'Статус', width: 69, pin: 'right', className: 'pr-0', cell: toggle },
    {
      key: 'actions',
      title: <span className="sr-only">Дії</span>,
      width: 112,
      pin: 'right',
      className: 'pr-5',
      cell: (product) => <div className="flex justify-end gap-2">{buttons(product)}</div>,
    },
  ];

  const isWindowOpen = (name: WindowName) => ({
    isOpen: opened === name,
    onClose: () => setOpened(null),
    count: selection.count,
  });

  return (
    <>
      <PageHead
        crumbs={pageCrumbs('/products')}
        title="Товари"
        isTight
        actions={
          <>
            <DuplicateButton isActive={selection.count > 0} onClick={duplicate} />
            <Button href="/products/new" icon="plus">
              Додати товар
            </Button>
          </>
        }
      />
      <UrlTabs param="status" tabs={TABS} label="Стан товару" />
      <div className="flex flex-wrap items-center gap-2 max-lg:hidden">
        <SearchField value={search} onChange={(q) => update({ q })} placeholder="Назва або код товару" />
        <Popover
          kind="dialog"
          label="Категорія"
          trigger={(props) => (
            <FilterButton trigger={props}>
              {`Категорія: ${categoryNames.length ? categoryNames[0] : 'усі'}${categoryNames.length > 1 ? ` +${categoryNames.length - 1}` : ''}`}
            </FilterButton>
          )}
        >
          <div className={cn(PANEL, 'w-[300px] p-1.5')}>
            <CategoryPicker
              look="menu"
              categories={categories}
              counts={counts}
              chosen={chosen}
              onToggle={(id) => update({ category: toKey(toggleBranch(categories, chosen, id)) })}
            />
          </div>
        </Popover>
        <FilterSelect title="Наявність" options={STOCKS} value={stock} onChange={(value) => update({ stock: value })} />
        <FilterSelect title="Акція" options={SALES} value={sale} onChange={(value) => update({ sale: value })} />
        {selection.count ? (
          <>
            <ActionMenu
              label={TEXT.bulkActions}
              actions={actions}
              trigger={(props) => (
                <Button {...props} hasList>
                  {`${TEXT.bulkActions} (${selection.count})`}
                </Button>
              )}
            />
            <SelectionActions onRemove={() => setRemoving([...selection.ids])} onClear={selection.clear} />
          </>
        ) : (
          <Button hasList onClick={askSelection}>
            {TEXT.bulkActions}
          </Button>
        )}
        <ColumnsMenu choices={COLUMNS} className="ml-auto" />
      </div>
      <div className="flex gap-2 lg:hidden">
        <SearchField value={search} onChange={(q) => update({ q })} placeholder="Назва або код" className="grow" />
        <IconButton icon="filters" iconSize={18} label={TEXT.filters} onClick={() => setSheet('filters')} />
      </div>
      <div className="flex items-center gap-2 lg:hidden">
        <Checkbox
          checked={pageIds.length > 0 && pageIds.every(selection.has)}
          onChange={() => selection.toggleAll(pageIds)}
          className="grow gap-2.5"
        >
          <span className="text-14 font-medium text-ink">{TEXT.selectAll}</span>
        </Checkbox>
        <Button href="/products/new" aria-label="Додати товар" className="w-11 !px-0">
          <Icon name="plus" size={20} stroke={1.5} />
        </Button>
        <Button hasList onClick={openBulk}>
          {TEXT.bulkActions}
        </Button>
      </div>
      <FilterChips chips={chips} onReset={resetFilters} />

      <DataTable
        label="Товари"
        columns={pick(columns)}
        rows={rows}
        rowId={({ id }) => id}
        rowName={({ name }) => name.uk}
        rowHeight={60}
        selection={selection}
        sort={sort}
        sortHref={(key) => hrefWith({ sort: key, dir: sort?.key === key && sort.direction === 'asc' ? 'desc' : null })}
        empty={
          <EmptyState
            action={
              <Button variant="secondary" onClick={resetFilters}>
                {TEXT.resetFilters}
              </Button>
            }
          />
        }
        card={(product) => (
          <MobileCard
            href={`/products/${product.id}`}
            title={product.name.uk}
            photo={<ProductPhoto photo={product.photo} size={56} />}
            note={`Код: ${product.code}`}
            mark={draftBadge(product)}
            isSelected={selection.has(product.id)}
            onSelect={() => selection.toggle(product.id)}
            rows={[
              ...PRICE_GROUPS.map(({ key, title }) => ({
                label: title,
                value: <ProductPrice price={product.prices[key]} />,
              })),
              {
                label: 'Залишок',
                value:
                  product.stock > 0 ? (
                    `${stockLabel(product)}, ${product.stock} шт.`
                  ) : (
                    <span className="text-danger">{stockLabel(product)}</span>
                  ),
              },
              { label: 'Головна категорія', value: categoryName(product.categories[0]) },
              { label: 'Переклад', value: <TranslationBadges translated={translatedCodes(product.name)} /> },
            ]}
            actions={
              <>
                <span className="flex grow">{toggle(product)}</span>
                {buttons(product)}
              </>
            }
          />
        )}
      />
      <Pagination {...pages} selected={selection.count} />

      <SelectionBar count={selection.count} onRemove={() => setRemoving([...selection.ids])} onClear={selection.clear}>
        <Button hasList onClick={openBulk}>
          {TEXT.bulkActions}
        </Button>
      </SelectionBar>
      <FilterSheet
        isOpen={sheet === 'filters'}
        onClose={() => setSheet(null)}
        found={found.length}
        onFilter={update}
        filters={[
          {
            key: 'category',
            title: 'Категорія',
            value: categoryKey,
            caption: categoryNames.join(', ') || 'Усі',
            render: (draft, setDraft) => (
              <CategoryPicker
                look="sheet"
                categories={categories}
                counts={counts}
                chosen={toSet(draft)}
                onToggle={(id) => setDraft(toKey(toggleBranch(categories, toSet(draft), id)))}
              />
            ),
          },
          { key: 'stock', title: 'Наявність', value: stock, options: STOCKS },
          { key: 'sale', title: 'Акція', value: sale, options: SALES },
        ]}
      />
      <BottomSheet
        isOpen={sheet === 'bulk'}
        onClose={() => setSheet(null)}
        title={`${TEXT.bulkActions}, вибрано ${selection.count}`}
      >
        <SheetActions
          actions={sheetActions.map((action) => ({
            ...action,
            onSelect: () => {
              setSheet(null);
              action.onSelect();
            },
          }))}
        />
      </BottomSheet>

      <QuantityWindow
        {...isWindowOpen('quantity')}
        onSave={(next) => applyToSelected((product) => ({ stock: next(product.stock) }), 'Кількість змінено')}
      />
      {(['add', 'remove'] as const).map((mode) => (
        <CategoryWindow
          // A new choice every time the window opens
          key={`${mode}-${opened === mode}`}
          {...isWindowOpen(mode)}
          mode={mode}
          categories={categories}
          onSave={(ids) =>
            applyToSelected(
              (product) => ({
                categories:
                  mode === 'add'
                    ? [...new Set([...product.categories, ...ids])]
                    : product.categories.filter((id) => !ids.includes(id)),
              }),
              mode === 'add' ? 'Категорію додано' : 'Категорію прибрано',
            )
          }
        />
      ))}
      <SaleWindow {...isWindowOpen('sale')} onSave={setSale} />
      <ConfirmModal
        isOpen={removing.length > 0}
        onClose={() => setRemoving([])}
        onConfirm={remove}
        title={removing.length > 1 ? 'Видалити товари?' : 'Видалити товар?'}
        text={
          removing.length > 1
            ? `Вибрано ${plural(removing.length, PRODUCT_WORDS)}.\nВідновити їх буде неможливо.`
            : 'Відновити його буде неможливо.'
        }
      />
    </>
  );
}

const labelOf = (options: { value: string; label: string }[], value: string) =>
  options.find((option) => option.value === value)?.label;
/** The chosen categories live in the address: ?category=cabins,square */
const toSet = (key: string): ReadonlySet<string> => new Set(key.split(',').filter(Boolean));
const toKey = (ids: ReadonlySet<string>) => [...ids].join(',');
