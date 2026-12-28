// The categories come as a flat list, these helpers read it as a tree.
import type { Category } from '@/types/catalog';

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
