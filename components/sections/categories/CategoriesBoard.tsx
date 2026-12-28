'use client';

import { useState } from 'react';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { EmptyState } from '@/components/ui/EmptyState';
import { IconButton } from '@/components/ui/IconButton';
import { PageHead } from '@/components/ui/PageHead';
import { UrlTabs } from '@/components/ui/Tabs';
import { useToast } from '@/components/ui/Toasts';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useTreeDrag } from '@/hooks/useTreeDrag';
import { useUrlState } from '@/hooks/useUrlState';
import { SETTINGS } from '@/config/settings';
import { flattenTree, moveCategory, removeCategory, removeCategoryText, visibleNodes } from '@/lib/categoryTree';
import { patchItem } from '@/lib/list';
import { pageCrumbs } from '@/lib/menu';
import type { Category } from '@/types/catalog';
import { AddCategory, type NewCategory } from './AddCategory';
import { CategoryRow } from './CategoryRow';

type CategoriesBoardProps = { initialCategories: Category[]; counts: Record<string, number> };

type Test = (category: Category) => boolean;
const isOn: Test = ({ isActive }) => isActive;
const isOff: Test = ({ isActive, isDraft }) => !isActive && !isDraft;
const isDraftOnly: Test = ({ isDraft }) => isDraft;
const FILTERS: Partial<Record<string, Test>> = { on: isOn, off: isOff, draft: isDraftOnly };

/** Tree of categories and the form that adds one. All changes live until the page is reloaded. */
export function CategoriesBoard({ initialCategories, counts }: CategoriesBoardProps) {
  const showToast = useToast();
  const { params } = useUrlState();
  const isPhone = useMediaQuery(`(max-width: ${SETTINGS.breakpointLg - 1}px)`);
  const indent = isPhone ? 16 : 36;
  const [categories, setCategories] = useState(initialCategories);
  const [closed, setClosed] = useState<ReadonlySet<string>>(new Set());
  const [removing, setRemoving] = useState<Category>();
  const [isAdding, setIsAdding] = useState(false);

  const filter = FILTERS[params.get('status') ?? ''];
  // A filtered list is flat and cannot be sorted: the neighbours are not on the screen
  const nodes = filter
    ? flattenTree(categories).flatMap(({ category }) => (filter(category) ? { category, depth: 0 } : []))
    : visibleNodes(categories, closed);
  const childrenOf = (id: string) => categories.filter(({ parentId }) => parentId === id);
  const open = (id?: string) => id && setClosed((prev) => new Set([...prev].filter((item) => item !== id)));

  // BACKEND: save the parent and the order after every move.
  const { list, drag, isInside, handleProps } = useTreeDrag({
    categories,
    nodes,
    indent,
    onMove: (id, { parentId, beforeId }) => {
      setCategories((prev) => moveCategory(prev, id, parentId, beforeId));
      open(parentId);
    },
  });

  function add({ name, parentId, photo }: NewCategory) {
    const category = { id: `new-${Date.now()}`, parentId, name: { uk: name }, photo, isActive: true, isDraft: false };
    setCategories([...categories, category]);
    open(parentId);
    showToast(`Категорію «${name}» додано`);
  }

  function fold(id: string) {
    const next = new Set(closed);
    if (!next.delete(id)) next.add(id);
    setClosed(next);
  }

  function remove() {
    if (!removing) return;
    setCategories(removeCategory(categories, removing.id));
    showToast(`Категорію «${removing.name.uk}» видалено`);
    setRemoving(undefined);
  }

  const count = (test: Test) => categories.filter(test).length;
  const tabs = [
    { value: 'all', label: `Усі (${categories.length})` },
    { value: 'on', label: `Увімкнені (${count(isOn)})` },
    { value: 'off', label: `Вимкнені (${count(isOff)})` },
    { value: 'draft', label: `Чернетки (${count(isDraftOnly)})` },
  ];

  const row = (category: Category, depth: number, isLifted = false) => (
    <CategoryRow
      category={category}
      isTop={depth === 0 && !filter}
      hasChildren={!filter && childrenOf(category.id).length > 0}
      isClosed={closed.has(category.id)}
      onFold={() => fold(category.id)}
      onActive={(isActive) =>
        setCategories(patchItem(categories, category.id, { isActive, isDraft: isActive ? false : category.isDraft }))
      }
      onRemove={() => setRemoving(category)}
      handleProps={filter ? undefined : handleProps(category.id)}
      isLifted={isLifted}
    />
  );

  const lifted = drag && categories.find(({ id }) => id === drag.id);
  const rest = drag ? nodes.filter((node) => !isInside(node, drag.id)) : nodes;
  const parent = drag?.target.parentId && categories.find(({ id }) => id === drag.target.parentId);
  const gap = drag && (
    <li key="gap" style={{ marginLeft: drag.target.depth * indent }}>
      <div className="flex h-11 items-center justify-end rounded-8 border border-dashed border-accent bg-accent-light/60 px-3.5 text-12.5 font-medium text-accent-text max-lg:h-[60px]">
        {parent && `Стане підкатегорією «${parent.name.uk}»`}
      </div>
    </li>
  );

  return (
    <>
      <PageHead
        isTight
        hasMobileText
        crumbs={pageCrumbs('/products/categories')}
        title="Категорії"
        text={
          <>
            <span className="max-lg:hidden">Перетягніть категорію, щоб змінити порядок.</span>
            <span className="lg:hidden">Утримуйте й перетягніть категорію, щоб змінити порядок.</span> Потягніть
            праворуч, щоб зробити її підкатегорією.
          </>
        }
      />
      <div className="categories flex items-start gap-5 max-lg:-mt-[5px]">
        <AddCategory
          categories={categories}
          onAdd={add}
          isSheetOpen={isAdding}
          onSheetClose={() => setIsAdding(false)}
        />
        <section aria-label="Дерево категорій" className="flex min-w-0 grow flex-col">
          <h2 className="mb-3 mt-[3px] text-15 font-semibold leading-[19px] max-lg:hidden">Дерево категорій</h2>
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 max-lg:mb-2.5">
            <UrlTabs param="status" tabs={tabs} label="Стан категорій" />
            {!filter && (
              <div className="flex items-center gap-2 text-13 font-medium text-accent-text max-lg:text-14 max-lg:font-semibold">
                <FoldLink onClick={() => setClosed(new Set())}>Розгорнути всі</FoldLink>
                <span aria-hidden>·</span>
                <FoldLink onClick={() => setClosed(new Set(categories.flatMap(({ parentId }) => parentId ?? [])))}>
                  Згорнути всі
                </FoldLink>
              </div>
            )}
            <IconButton
              icon="plus"
              iconSize={20}
              label="Додати категорію"
              onClick={() => setIsAdding(true)}
              className="ml-auto !border-0 !bg-accent !text-white lg:hidden"
            />
          </div>
          {nodes.length ? (
            <ul ref={list} className="flex flex-col gap-[5px] max-lg:gap-2.5">
              {rest.flatMap(({ category, depth }, index) => [
                drag?.target.index === index && gap,
                <li key={category.id} data-tree-id={category.id} style={{ marginLeft: depth * indent }}>
                  {row(category, depth)}
                </li>,
              ])}
              {drag?.target.index === rest.length && gap}
            </ul>
          ) : (
            <EmptyState />
          )}
        </section>
      </div>
      {drag && lifted && (
        <div
          className="pointer-events-none fixed z-20 cursor-grabbing"
          style={{ left: drag.left, top: drag.top, width: drag.width }}
        >
          {row(lifted, nodes.find(({ category }) => category.id === drag.id)?.depth ?? 0, true)}
        </div>
      )}
      <ConfirmModal
        isOpen={Boolean(removing)}
        onClose={() => setRemoving(undefined)}
        onConfirm={remove}
        title={`Видалити категорію «${removing?.name.uk ?? ''}»?`}
        text={removing && removeCategoryText(counts[removing.id] ?? 0, childrenOf(removing.id).length)}
      />
    </>
  );
}

function FoldLink({ onClick, children }: { onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="relative underline decoration-transparent underline-offset-2 transition-colors before:absolute before:-inset-x-1 before:-inset-y-2.5 hover:decoration-current"
    >
      {children}
    </button>
  );
}
