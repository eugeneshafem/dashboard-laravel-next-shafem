// The categories come as a flat list, these helpers read it as a tree.
import type { Option } from '@/components/ui/OptionList';
import type { Category } from '@/types/catalog';
import { PRODUCT_WORDS } from './catalogOptions';
import { plural } from './format';

/** The deepest level: 0 is the top one. */
export const MAX_DEPTH = 2;

export type CategoryNode = { category: Category; depth: number };

/** All the categories in the order of the tree: every parent is followed by its children. */
export function flattenTree(categories: Category[], parentId?: string, depth = 0): CategoryNode[] {
  return categories
    .filter((category) => category.parentId === parentId)
    .flatMap((category) => [{ category, depth }, ...flattenTree(categories, category.id, depth + 1)]);
}

/** The category itself and everything inside it. */
export const branchIds = (categories: Category[], id: string): string[] => [
  id,
  ...flattenTree(categories, id).map(({ category }) => category.id),
];

/** Parents from the nearest one to the top. */
export function ancestorIds(categories: Category[], id: string): string[] {
  const parentId = categories.find((category) => category.id === id)?.parentId;
  return parentId ? [parentId, ...ancestorIds(categories, parentId)] : [];
}

/** Presses a category in the filter: it is chosen with everything inside it. */
export function toggleBranch(categories: Category[], chosen: ReadonlySet<string>, id: string): Set<string> {
  const next = new Set(chosen);
  const branch = branchIds(categories, id);
  if (chosen.has(id)) [...branch, ...ancestorIds(categories, id)].forEach((item) => next.delete(item));
  else branch.forEach((item) => next.add(item));
  return next;
}

/** Names of the chosen categories without the ones that are inside another chosen category. */
export const chosenNames = (categories: Category[], chosen: ReadonlySet<string>) =>
  categories
    .filter(({ id, parentId }) => chosen.has(id) && !(parentId && chosen.has(parentId)))
    .map(({ name }) => name.uk);

/** Branches with a pressed arrow are closed. */
export function visibleNodes(categories: Category[], closed: ReadonlySet<string>): CategoryNode[] {
  return flattenTree(categories).filter(
    ({ category }) => !ancestorIds(categories, category.id).some((id) => closed.has(id)),
  );
}

/** Puts a category with its branch before another one, or to the end of the parent. */
export function moveCategory(categories: Category[], id: string, parentId?: string, beforeId?: string): Category[] {
  const moved = categories.find((category) => category.id === id);
  if (!moved || beforeId === id) return categories;
  const rest = categories.filter((category) => category.id !== id);
  const index = beforeId ? rest.findIndex((category) => category.id === beforeId) : rest.length;
  return [...rest.slice(0, index), { ...moved, parentId }, ...rest.slice(index)];
}

/** The children of a deleted category go one level up, to its place. */
export function removeCategory(categories: Category[], id: string): Category[] {
  const parentId = categories.find((category) => category.id === id)?.parentId;
  const children = categories.filter((category) => category.parentId === id);
  return categories
    .filter((category) => category.parentId !== id)
    .flatMap((category) => (category.id === id ? children.map((child) => ({ ...child, parentId })) : category));
}

/** Text of the window that asks before a category is deleted. */
export function removeCategoryText(products: number, children: number) {
  const inside = [
    products && plural(products, PRODUCT_WORDS),
    children && plural(children, ['підкатегорія', 'підкатегорії', 'підкатегорій']),
  ].filter(Boolean);
  if (!inside.length) return 'Відновити її буде неможливо.';
  const after = [
    products && 'товари залишаться в каталозі',
    children && 'підкатегорії піднімуться на рівень вище',
  ].filter(Boolean);
  const text = `${after.join(', а ')}.`;
  return `У ній ${inside.join(' і ')}. ${text[0].toUpperCase()}${text.slice(1)}`;
}

/** Categories as the values of a field, «Немає» first. The branch that is being edited is left out. */
export function parentOptions(categories: Category[], editedId?: string): Option[] {
  const own = new Set(editedId ? branchIds(categories, editedId) : []);
  return [
    { value: '', label: 'Немає' },
    ...flattenTree(categories)
      .filter(({ category, depth }) => depth < MAX_DEPTH && !own.has(category.id))
      .map(({ category, depth }) => ({ value: category.id, label: category.name.uk, depth })),
  ];
}
