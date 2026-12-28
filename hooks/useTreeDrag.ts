'use client';

import { useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { MAX_DEPTH, ancestorIds, flattenTree, type CategoryNode } from '@/lib/categoryTree';
import type { Category } from '@/types/catalog';

export type TreeTarget = { index: number; depth: number; parentId?: string; beforeId?: string };
export type TreeDrag = { id: string; left: number; top: number; width: number; target: TreeTarget };

type TreeDragOptions = {
  categories: Category[];
  /** Rows on the screen, without closed branches. */
  nodes: CategoryNode[];
  /** Shift of one level, px. */
  indent: number;
  onMove: (id: string, target: TreeTarget) => void;
};

/** Moves a branch of the tree: up and down changes the order, to the right makes a subcategory. */
export function useTreeDrag({ categories, nodes, indent, onMove }: TreeDragOptions) {
  const list = useRef<HTMLUListElement>(null);
  const [drag, setDrag] = useState<TreeDrag>();

  /** Place of the branch when it stands before the row with this number. */
  function findTarget(rest: CategoryNode[], index: number, wanted: number, height: number): TreeTarget {
    const previous = rest[index - 1];
    const next = rest[index];
    const max = previous ? Math.min(previous.depth + 1, MAX_DEPTH - height) : 0;
    const depth = Math.max(Math.min(wanted, max), next?.depth ?? 0, 0);
    const parent = depth ? rest.slice(0, index).findLast((node) => node.depth === depth - 1) : undefined;
    return {
      index,
      depth,
      parentId: parent?.category.id,
      beforeId: next?.depth === depth ? next.category.id : undefined,
    };
  }

  const isInside = (node: CategoryNode, id: string) =>
    node.category.id === id || ancestorIds(categories, node.category.id).includes(id);
  /** Levels under the category. */
  const heightOf = (id: string) => Math.max(0, ...flattenTree(categories, id).map((node) => node.depth + 1));

  function start(event: ReactPointerEvent<HTMLElement>, id: string) {
    if (event.button) return;
    const row = event.currentTarget.closest<HTMLElement>('[data-tree-id]');
    const node = nodes.find(({ category }) => category.id === id);
    if (!row || !node) return;
    const rest = nodes.filter((item) => !isInside(item, id));
    const height = heightOf(id);
    const box = row.getBoundingClientRect();
    const from = { x: event.clientX, y: event.clientY };
    let latest: TreeDrag | undefined;

    const move = ({ clientX, clientY }: PointerEvent) => {
      if (!latest && Math.hypot(clientX - from.x, clientY - from.y) < 5) return;
      const rows = [...(list.current?.querySelectorAll<HTMLElement>('[data-tree-id]') ?? [])].filter((item) =>
        rest.some(({ category }) => category.id === item.dataset.treeId),
      );
      const index = rows.filter((item) => {
        const { top, height: rowHeight } = item.getBoundingClientRect();
        return top + rowHeight / 2 < clientY;
      }).length;
      const wanted = node.depth + Math.round((clientX - from.x) / indent);
      latest = {
        id,
        left: box.left + clientX - from.x,
        top: box.top + clientY - from.y,
        width: Math.min(box.width, 620),
        target: findTarget(rest, index, wanted, height),
      };
      setDrag(latest);
    };
    const stop = (isDropped: boolean) => () => {
      controller.abort();
      document.body.style.userSelect = '';
      delete document.body.dataset.sorting;
      if (isDropped && latest) onMove(id, latest.target);
      setDrag(undefined);
    };
    const controller = new AbortController();
    const { signal } = controller;
    document.body.style.userSelect = 'none';
    document.body.dataset.sorting = 'true';
    window.addEventListener('pointermove', move, { signal });
    window.addEventListener('pointerup', stop(true), { signal });
    window.addEventListener('pointercancel', stop(false), { signal });
  }

  /** Arrows: up and down among the neighbours, right into the category above, left one level up. */
  function handleKey(event: KeyboardEvent<HTMLElement>, id: string) {
    if (!event.key.startsWith('Arrow')) return;
    event.preventDefault();
    const { parentId } = categories.find((category) => category.id === id)!;
    const siblings = categories.filter((category) => category.parentId === parentId);
    const index = siblings.findIndex((category) => category.id === id);
    const move = (nextParent?: string, beforeId?: string) =>
      onMove(id, { index: 0, depth: 0, parentId: nextParent, beforeId });

    if (event.key === 'ArrowUp' && index > 0) move(parentId, siblings[index - 1].id);
    if (event.key === 'ArrowDown' && index < siblings.length - 1) move(parentId, siblings[index + 2]?.id);
    if (event.key === 'ArrowRight' && index > 0) {
      const depth = ancestorIds(categories, id).length + 1;
      if (depth + heightOf(id) <= MAX_DEPTH) move(siblings[index - 1].id);
    }
    if (event.key === 'ArrowLeft' && parentId) {
      const parent = categories.find((category) => category.id === parentId)!;
      const uncles = categories.filter((category) => category.parentId === parent.parentId);
      move(parent.parentId, uncles[uncles.indexOf(parent) + 1]?.id);
    }
  }

  return {
    list,
    drag,
    isInside,
    handleProps: (id: string) => ({
      onPointerDown: (event: ReactPointerEvent<HTMLElement>) => start(event, id),
      onKeyDown: (event: KeyboardEvent<HTMLElement>) => handleKey(event, id),
    }),
  };
}
