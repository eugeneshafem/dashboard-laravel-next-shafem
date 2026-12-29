'use client';

import { useState } from 'react';
import { Icon } from '@/components/icons/Icon';
import { Badge, Tag, TranslationBadges } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { DataTable, TwoLines } from '@/components/ui/DataTable';
import { DuplicateButton } from '@/components/ui/DuplicateButton';
import { EditLink } from '@/components/ui/EditLink';
import { EmptyState } from '@/components/ui/EmptyState';
import { FilterChips, FilterSelect, SearchField, SelectionActions, type Chip } from '@/components/ui/Filters';
import { FilterSheet } from '@/components/ui/FilterSheet';
import { IconButton } from '@/components/ui/IconButton';
import { MobileCard } from '@/components/ui/MobileCard';
import { PageHead } from '@/components/ui/PageHead';
import { Pagination } from '@/components/ui/Pagination';
import { PeriodFilter, PeriodSheet, periodRange, titledPeriod } from '@/components/ui/PeriodFilter';
import { ProductPhoto } from '@/components/ui/ProductPhoto';
import { SelectionBar } from '@/components/ui/SelectionBar';
import { UrlTabs } from '@/components/ui/Tabs';
import { useToast } from '@/components/ui/Toasts';
import { Toggle } from '@/components/ui/Toggle';
import { TEXT } from '@/config/texts';
import { usePagedRows } from '@/hooks/usePagedRows';
import { useSelection } from '@/hooks/useSelection';
import { useUrlPeriod } from '@/hooks/useUrlPeriod';
import { useUrlState } from '@/hooks/useUrlState';
import { POST_WORDS } from '@/lib/blogForm';
import { translatedCodes } from '@/lib/catalogOptions';
import { IN_STATE, copyRecord, stateTabs } from '@/lib/catalogRecord';
import { formatDate, today } from '@/lib/dates';
import { plural } from '@/lib/format';
import { patchItem } from '@/lib/list';
import { pageCrumbs } from '@/lib/menu';
import type { Post, PostTag } from '@/types/blog';
import type { Author } from '@/types/history';
import type { Column } from '@/types/table';

type PostsTableProps = { initialPosts: Post[]; tags: PostTag[]; authors: Author[] };

/** An article that waits for its day. */
const noteOf = ({ isActive, publishedAt }: Post) => (isActive && publishedAt > today() ? 'Запланована' : undefined);

export function PostsTable({ initialPosts, tags, authors }: PostsTableProps) {
  const { params, update, hrefWith } = useUrlState();
  const { period, setPeriod } = useUrlPeriod();
  const selection = useSelection();
  const showToast = useToast();
  // STUB: changes live until the page is reloaded. BACKEND: send them to the API.
  const [posts, setPosts] = useState(initialPosts);
  const [removing, setRemoving] = useState<Post[]>([]);
  const [sheet, setSheet] = useState<'filters' | 'period'>();

  const tagName = (id: string) => tags.find((tag) => tag.id === id)?.name.uk;
  const search = params.get('q') ?? '';
  const inTab = IN_STATE[params.get('status') ?? ''];
  const tag = tags.find(({ id }) => id === params.get('tag'))?.id ?? '';
  const author = authors.find(({ name }) => name === params.get('author'))?.name ?? '';
  const range = periodRange(period);
  const isOldFirst = params.get('dir') === 'asc';
  const words = search.toLowerCase();

  const found = posts
    .filter(
      (post) =>
        post.name.uk.toLowerCase().includes(words) &&
        (!inTab || inTab(post)) &&
        (!tag || post.tags.includes(tag)) &&
        (!author || post.author === author) &&
        (!range || (post.publishedAt >= range.from && post.publishedAt <= range.to)),
    )
    .sort((a, b) => a.publishedAt.localeCompare(b.publishedAt) * (isOldFirst ? 1 : -1));
  const { rows, pages } = usePagedRows(found);
  const pageIds = rows.map(({ id }) => id);

  // Only the tags that have articles
  const tagOptions = tags
    .filter(({ id }) => id === tag || posts.some((post) => post.tags.includes(id)))
    .map(({ id, name }) => ({ value: id, label: name.uk }))
    .sort((a, b) => a.label.localeCompare(b.label, 'uk'));
  const authorOptions = authors.map(({ name }) => ({ value: name, label: name }));
  const reset = () => update({ q: null, status: null, tag: null, author: null, period: null, from: null, to: null });

  const chips: Chip[] = [];
  if (tag) chips.push({ key: 'tag', label: `Тег: ${tagName(tag)}`, onRemove: () => update({ tag: null }) });
  if (author) chips.push({ key: 'author', label: `Автор: ${author}`, onRemove: () => update({ author: null }) });
  if (range) {
    chips.push({
      key: 'period',
      label: titledPeriod('Публікація', period),
      onRemove: () => setPeriod({ preset: '' }),
    });
  }

  function duplicate() {
    if (!selection.count) return showToast('Спочатку виберіть статті', { tone: 'error' });
    setPosts((prev) => prev.flatMap((post) => (selection.has(post.id) ? [post, copyRecord(post, prev).copy] : [post])));
    showToast(selection.count > 1 ? 'Статті скопійовано' : 'Статтю скопійовано');
    selection.clear();
  }

  function remove() {
    setPosts((prev) => prev.filter((post) => !removing.includes(post)));
    showToast(removing.length > 1 ? 'Статті видалено' : 'Статтю видалено');
    setRemoving([]);
    selection.clear();
  }
  const askRemove = () => setRemoving(posts.filter(({ id }) => selection.has(id)));

  const draft = ({ isDraft }: Post) =>
    isDraft && (
      <Badge tone="draft" className="max-lg:h-[23px] max-lg:text-12">
        Чернетка
      </Badge>
    );
  const tagList = (post: Post) => post.tags.map((id) => <Tag key={id}>{tagName(id)}</Tag>);
  const toggle = (post: Post) => (
    <Toggle
      isOn={post.isActive}
      ariaLabel={`Показувати на сайті: ${post.name.uk}`}
      onChange={(isActive) => {
        setPosts((prev) => patchItem(prev, post.id, { isActive, isDraft: isActive ? false : post.isDraft }));
        showToast(isActive ? 'Статтю ввімкнено' : 'Статтю вимкнено');
      }}
    />
  );
  const buttons = (post: Post) => (
    <>
      <IconButton icon="pencil" label={`Редагувати «${post.name.uk}»`} href={`/blog/${post.id}`} />
      <IconButton
        icon="trash"
        tone="danger"
        label={`${TEXT.remove} «${post.name.uk}»`}
        onClick={() => setRemoving([post])}
      />
    </>
  );

  const columns: Column<Post>[] = [
    {
      key: 'name',
      title: 'Стаття',
      width: 340,
      pin: 'left',
      isFluid: true,
      className: '!pl-[11px]',
      cell: (post) => (
        <div className="flex items-center gap-3">
          <EditLink isExtra href={`/blog/${post.id}`} className="shrink-0">
            <ProductPhoto photo={post.photo} size={40} width={58} />
          </EditLink>
          <div className="flex min-w-0 flex-col items-start gap-0.5">
            <EditLink href={`/blog/${post.id}`} className="line-clamp-2 font-medium leading-[17px]">
              {post.name.uk}
            </EditLink>
            {draft(post)}
          </div>
        </div>
      ),
    },
    {
      key: 'tags',
      title: 'Теги',
      width: 180,
      className: '!pl-2.5',
      cell: (post) => <div className="flex flex-col items-start gap-1 py-1">{tagList(post)}</div>,
    },
    { key: 'author', title: 'Автор', width: 145, className: '!pl-2.5', cell: (post) => post.author },
    {
      key: 'translation',
      title: 'Переклад',
      width: 115,
      className: '!pl-2.5',
      cell: ({ name }) => <TranslationBadges translated={translatedCodes(name)} />,
    },
    {
      key: 'date',
      title: 'Публікація',
      width: 140,
      sortable: true,
      className: '!pl-2.5',
      cell: (post) => <TwoLines title={formatDate(post.publishedAt)} note={noteOf(post)} />,
    },
    { key: 'status', title: 'Статус', width: 68, pin: 'right', className: '!pl-2.5 pr-0', cell: toggle },
    {
      key: 'actions',
      title: <span className="sr-only">Дії</span>,
      width: 116,
      pin: 'right',
      className: 'pr-[19px]',
      cell: (post) => <div className="flex justify-end gap-2">{buttons(post)}</div>,
    },
  ];

  return (
    <>
      <PageHead
        isTight
        crumbs={pageCrumbs('/blog')}
        title="Блог"
        actions={
          <>
            <DuplicateButton isActive={selection.count > 0} onClick={duplicate} />
            <Button href="/blog/new" icon="plus">
              Додати статтю
            </Button>
          </>
        }
      />
      <UrlTabs param="status" tabs={stateTabs(posts)} label="Стан статей" />
      <div className="flex flex-wrap items-center gap-2">
        <SearchField
          value={search}
          onChange={(q) => update({ q })}
          placeholder="Назва статті"
          className="max-lg:min-w-0 max-lg:grow"
        />
        <div className="flex flex-wrap gap-2 max-lg:hidden">
          <FilterSelect
            title="Тег"
            options={[{ value: '', label: 'Усі теги' }, ...tagOptions]}
            value={tag}
            onChange={(value) => update({ tag: value })}
          />
          <FilterSelect
            title="Автор"
            options={[{ value: '', label: 'Усі автори' }, ...authorOptions]}
            value={author}
            onChange={(value) => update({ author: value })}
          />
          <PeriodFilter hasFuture value={period} onChange={setPeriod} />
          {selection.count > 0 && (
            <SelectionActions count={selection.count} onRemove={askRemove} onClear={selection.clear} />
          )}
        </div>
        <div className="flex gap-2 lg:hidden">
          <IconButton
            icon="filters"
            iconSize={18}
            count={[tag, author].filter(Boolean).length}
            label={TEXT.filters}
            onClick={() => setSheet('filters')}
          />
          <IconButton
            icon="calendar"
            iconSize={18}
            count={range && 1}
            label="Період"
            onClick={() => setSheet('period')}
          />
        </div>
      </div>
      <FilterChips chips={chips} onReset={reset} />
      <div className="flex items-center justify-between lg:hidden">
        <Checkbox
          checked={pageIds.length > 0 && pageIds.every(selection.has)}
          onChange={() => selection.toggleAll(pageIds)}
          className="gap-2.5"
        >
          <span className="text-14 font-medium text-ink">{TEXT.selectAll}</span>
        </Checkbox>
        <Button href="/blog/new" aria-label="Додати статтю" className="w-11 !px-0">
          <Icon name="plus" size={20} stroke={1.5} />
        </Button>
      </div>

      <DataTable
        label="Статті"
        columns={columns}
        rows={rows}
        rowId={({ id }) => id}
        rowName={({ name }) => name.uk}
        rowHeight={60}
        selection={selection}
        sort={params.has('dir') ? { key: 'date', direction: isOldFirst ? 'asc' : 'desc' } : undefined}
        sortHref={() => hrefWith({ dir: isOldFirst ? 'desc' : 'asc' })}
        empty={
          <EmptyState
            action={
              <Button variant="secondary" onClick={reset}>
                {TEXT.resetFilters}
              </Button>
            }
          />
        }
        card={(post) => (
          <MobileCard
            href={`/blog/${post.id}`}
            title={post.name.uk}
            cover={<ProductPhoto isCover photo={post.photo} size={150} width={296} />}
            mark={draft(post)}
            isSelected={selection.has(post.id)}
            onSelect={() => selection.toggle(post.id)}
            rows={[
              {
                label: 'Теги',
                value: <div className="flex flex-wrap justify-end gap-1.5">{tagList(post)}</div>,
              },
              { label: 'Автор', value: post.author },
              { label: 'Публікація', value: formatDate(post.publishedAt), note: noteOf(post) },
              { label: 'Переклад', value: <TranslationBadges translated={translatedCodes(post.name)} /> },
            ]}
            actions={
              <>
                <span className="flex grow">{toggle(post)}</span>
                {buttons(post)}
              </>
            }
          />
        )}
      />
      <Pagination {...pages} selected={selection.count} />

      <SelectionBar count={selection.count} onRemove={askRemove} onClear={selection.clear}>
        <Button icon="copy" onClick={duplicate}>
          Дублювати
        </Button>
      </SelectionBar>
      <FilterSheet
        isOpen={sheet === 'filters'}
        onClose={() => setSheet(undefined)}
        found={found.length}
        onFilter={update}
        filters={[
          { key: 'tag', title: 'Тег', value: tag, options: [{ value: '', label: 'Усі' }, ...tagOptions] },
          { key: 'author', title: 'Автор', value: author, options: [{ value: '', label: 'Усі' }, ...authorOptions] },
        ]}
      />
      <PeriodSheet
        hasFuture
        isOpen={sheet === 'period'}
        onClose={() => setSheet(undefined)}
        value={period}
        onChange={setPeriod}
      />
      <ConfirmModal
        isOpen={removing.length > 0}
        onClose={() => setRemoving([])}
        onConfirm={remove}
        title={removing.length > 1 ? 'Видалити статті?' : 'Видалити статтю?'}
        text={
          removing.length > 1
            ? `Вибрано ${plural(removing.length, POST_WORDS)}. Вони зникнуть із сайту.`
            : `«${removing[0]?.name.uk ?? ''}» зникне із сайту.`
        }
      />
    </>
  );
}
