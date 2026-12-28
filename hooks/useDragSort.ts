'use client';

import type { KeyboardEvent, PointerEvent as ReactPointerEvent } from 'react';

const rowsOf = (handle: Element) => [
  ...(handle.closest('[data-sort-list], tbody')?.querySelectorAll<HTMLElement>('[data-sort-id]') ?? []),
];

/**
 * Sorting by a handle: mouse, finger and the arrow keys.
 * The list needs data-sort-list (a table body works without it), every row needs {...rowProps(id)}.
 */
export function useDragSort(onMove: (id: string, overId: string) => void) {
  function start(event: ReactPointerEvent<HTMLElement>, id: string) {
    if (event.button) return;
    const handle = event.currentTarget;

    const move = ({ clientY }: PointerEvent) => {
      const rows = rowsOf(handle);
      const from = rows.findIndex((row) => row.dataset.sortId === id);
      const to = rows.findIndex((row) => {
        const { top, bottom } = row.getBoundingClientRect();
        return clientY >= top && clientY <= bottom;
      });
      if (from < 0 || to < 0 || from === to) return;
      // Rows of different height would jump back and forth: wait for the middle of the next one
      const { top, height } = rows[to].getBoundingClientRect();
      const isPastMiddle = to > from ? clientY > top + height / 2 : clientY < top + height / 2;
      if (isPastMiddle) onMove(id, rows[to].dataset.sortId!);
    };
    const stop = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
      document.body.style.userSelect = '';
      delete document.body.dataset.sorting;
    };
    document.body.style.userSelect = 'none';
    document.body.dataset.sorting = 'true';
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
  }

  function handleKey(event: KeyboardEvent<HTMLElement>, id: string) {
    const shift = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    if (!shift) return;
    event.preventDefault();
    const rows = rowsOf(event.currentTarget);
    const over = rows[rows.findIndex((row) => row.dataset.sortId === id) + shift];
    if (over) onMove(id, over.dataset.sortId!);
  }

  return {
    rowProps: (id: string): { 'data-sort-id': string; className?: string } => ({ 'data-sort-id': id }),
    handleProps: (id: string) => ({
      onPointerDown: (event: ReactPointerEvent<HTMLElement>) => start(event, id),
      onKeyDown: (event: KeyboardEvent<HTMLElement>) => handleKey(event, id),
    }),
  };
}
