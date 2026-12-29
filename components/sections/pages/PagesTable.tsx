'use client';

import { useState } from 'react';
import { Icon } from '@/components/icons/Icon';
import { Badge, TranslationBadges } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { DataTable, TwoLines } from '@/components/ui/DataTable';
import { DuplicateButton } from '@/components/ui/DuplicateButton';
import { EditLink } from '@/components/ui/EditLink';
import { EmptyState } from '@/components/ui/EmptyState';
import { SearchField, SelectionActions } from '@/components/ui/Filters';
import { IconButton } from '@/components/ui/IconButton';
import { MobileCard } from '@/components/ui/MobileCard';
import { PageHead } from '@/components/ui/PageHead';
import { PageLink } from '@/components/ui/PageLink';
import { SelectionBar } from '@/components/ui/SelectionBar';
import { UrlTabs } from '@/components/ui/Tabs';
import { useToast } from '@/components/ui/Toasts';
import { Toggle } from '@/components/ui/Toggle';
import { TEXT } from '@/config/texts';
import { useSelection } from '@/hooks/useSelection';
import { useUrlState } from '@/hooks/useUrlState';
import { translatedCodes } from '@/lib/catalogOptions';
import { IN_STATE, copyRecord, stateTabs } from '@/lib/catalogRecord';
import { formatDay } from '@/lib/dates';
import { plural } from '@/lib/format';
import { patchItem } from '@/lib/list';
import { pageCrumbs } from '@/lib/menu';
import { HOME_ID, PAGE_WORDS, pageAddress } from '@/lib/pageForm';
import type { ShopPage } from '@/types/pages';
import type { Column } from '@/types/table';

const isHome = ({ id }: ShopPage) => id === HOME_ID;

export function PagesTable({ initialPages }: { initialPages: ShopPage[] }) {
  const { params, update, hrefWith } = useUrlState();
  const selection = useSelection();
  const showToast = useToast();
  // STUB: changes live until the page is reloaded. BACKEND: send them to the API.
  const [pages, setPages] = useState(initialPages);
  const [removing, setRemoving] = useState<ShopPage[]>([]);

  const search = params.get('q') ?? '';
  const words = search.toLowerCase();
  const inTab = IN_STATE[params.get('status') ?? ''];
  const isOldFirst = params.get('dir') === 'asc';
  const rows = pages
    .filter(
      (page) =>
        (page.name.uk.toLowerCase().includes(words) || pageAddress(page.slug).includes(words)) &&
        (!inTab || inTab(page)),
    )
    .sort((a, b) => a.changedAt.localeCompare(b.changedAt) * (isOldFirst ? 1 : -1));
  const ids = rows.filter((page) => !isHome(page)).map(({ id }) => id);

  function duplicate() {
    if (!selection.count) return showToast('Спочатку виберіть сторінки', { tone: 'error' });
    setPages((prev) =>
      prev.flatMap((page) => {
        if (!selection.has(page.id)) return [page];
        const { copy, number } = copyRecord(page, prev);
        return [page, { ...copy, slug: `${page.slug}-${number}` }];
      }),
    );
    showToast(selection.count > 1 ? 'Сторінки скопійовано' : 'Сторінку скопійовано');
    selection.clear();
  }

  function remove() {
    setPages((prev) => prev.filter((page) => !removing.includes(page)));
    showToast(removing.length > 1 ? 'Сторінки видалено' : 'Сторінку видалено');
    setRemoving([]);
    selection.clear();
  }
  const askRemove = () => setRemoving(pages.filter(({ id }) => selection.has(id)));

  const draft = ({ isDraft }: ShopPage) =>
    isDraft && (
      <Badge tone="draft" className="max-lg:h-[23px] max-lg:text-12">
        Чернетка
      </Badge>
    );
  const toggle = (page: ShopPage) =>
    !isHome(page) && (
      <Toggle
        isOn={page.isActive}
        ariaLabel={`Показувати на сайті: ${page.name.uk}`}
        onChange={(isActive) => {
          setPages((prev) => patchItem(prev, page.id, { isActive, isDraft: isActive ? false : page.isDraft }));
          showToast(isActive ? 'Сторінку ввімкнено' : 'Сторінку вимкнено');
        }}
      />
    );
  const buttons = (page: ShopPage) => (
    <>
      <IconButton icon="pencil" label={`Редагувати «${page.name.uk}»`} href={`/pages/${page.id}`} />
      {isHome(page) ? (
        // The pencil stays in line with the others
        <span className="w-[38px] max-lg:hidden" />
      ) : (
        <IconButton
          icon="trash"
          tone="danger"
          label={`${TEXT.remove} «${page.name.uk}»`}
          onClick={() => setRemoving([page])}
        />
      )}
    </>
  );

  const columns: Column<ShopPage>[] = [
    {
      key: 'name',
      title: 'Назва',
      width: 260,
      pin: 'left',
      isFluid: true,
      className: '!pl-[11px]',
      cell: (page) => (
        <div className="flex flex-col items-start gap-0.5">
          <EditLink href={`/pages/${page.id}`} className="line-clamp-2 font-medium leading-[16px]">
            {page.name.uk}
          </EditLink>
          {draft(page)}
        </div>
      ),
    },
    {
      key: 'address',
      title: 'Сторінка',
      width: 440,
      className: '!pl-2.5',
      cell: ({ slug }) => <PageLink href={pageAddress(slug)} />,
    },
    {
      key: 'translation',
      title: 'Переклад',
      width: 120,
      className: '!pl-2.5',
      cell: ({ name }) => <TranslationBadges translated={translatedCodes(name)} />,
    },
    {
      key: 'date',
      title: 'Змінено',
      width: 200,
      sortable: true,
      className: '!pl-2.5',
      cell: ({ changedAt, changedBy }) => <TwoLines title={formatDay(changedAt)} note={changedBy} />,
    },
    { key: 'status', title: 'Статус', width: 68, pin: 'right', className: '!pl-2.5 pr-0', cell: toggle },
    {
      key: 'actions',
      title: <span className="sr-only">Дії</span>,
      width: 116,
      pin: 'right',
      className: 'pr-[19px]',
      cell: (page) => <div className="flex justify-end gap-2">{buttons(page)}</div>,
    },
  ];

  return (
    <>
      <PageHead
        isTight
        crumbs={pageCrumbs('/pages')}
        title="Сторінки"
        actions={
          <>
            <DuplicateButton isActive={selection.count > 0} onClick={duplicate} />
            <Button href="/pages/new" icon="plus">
              Додати сторінку
            </Button>
          </>
        }
      />
      <UrlTabs param="status" tabs={stateTabs(pages)} label="Стан сторінок" />
      <div className="flex items-center gap-2">
        <SearchField
          value={search}
          onChange={(q) => update({ q })}
          placeholder="Назва або URL"
          className="max-lg:w-full"
        />
        <div className="flex gap-2 max-lg:hidden">
          {selection.count > 0 && (
            <SelectionActions count={selection.count} onRemove={askRemove} onClear={selection.clear} />
          )}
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
        <Button href="/pages/new" aria-label="Додати сторінку" className="w-11 !px-0">
          <Icon name="plus" size={20} stroke={1.5} />
        </Button>
      </div>

      <DataTable
        label="Сторінки"
        columns={columns}
        rows={rows}
        rowId={({ id }) => id}
        rowName={({ name }) => name.uk}
        rowHeight={58}
        selection={selection}
        isLocked={isHome}
        sort={params.has('dir') ? { key: 'date', direction: isOldFirst ? 'asc' : 'desc' } : undefined}
        sortHref={() => hrefWith({ dir: isOldFirst ? 'desc' : 'asc' })}
        empty={
          <EmptyState
            action={
              <Button variant="secondary" onClick={() => update({ q: null, status: null })}>
                {TEXT.resetFilters}
              </Button>
            }
          />
        }
        card={(page) => (
          <MobileCard
            href={`/pages/${page.id}`}
            title={page.name.uk}
            mark={draft(page)}
            isMarkBelow
            isSelected={selection.has(page.id)}
            onSelect={isHome(page) ? undefined : () => selection.toggle(page.id)}
            rows={[
              { label: 'Сторінка', value: <PageLink href={pageAddress(page.slug)} />, isStacked: true },
              { label: 'Змінено', value: `${formatDay(page.changedAt)}, ${page.changedBy}` },
              { label: 'Переклад', value: <TranslationBadges translated={translatedCodes(page.name)} /> },
            ]}
            actions={
              <>
                <span className="flex grow">{toggle(page)}</span>
                {buttons(page)}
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
      <ConfirmModal
        isOpen={removing.length > 0}
        onClose={() => setRemoving([])}
        onConfirm={remove}
        title={removing.length > 1 ? 'Видалити сторінки?' : 'Видалити сторінку?'}
        text={
          removing.length > 1
            ? `Вибрано ${plural(removing.length, PAGE_WORDS)}. Вони зникнуть із сайту, посилання на них перестануть працювати.`
            : `«${removing[0]?.name.uk ?? ''}» зникне із сайту. Посилання на неї перестануть працювати.`
        }
      />
    </>
  );
}
