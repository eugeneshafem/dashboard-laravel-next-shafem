'use client';

import { useEffect, useRef, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { flushSync } from 'react-dom';
import { createDragLayer } from './dragLayer';

type OnMove = (id: string, overId: string) => void;

/** Path of the cursor before the row is taken, px. */
const START = 5;
/** Movement of the neighbours and landing of the row, ms. */
const DURATION = 160;
/** Distance to the edge where the page starts to scroll, and its biggest step, px. */
const EDGE = 90;
const MAX_STEP = 14;

const listOf = (handle: Element) => handle.closest<HTMLElement>('[data-sort-list], tbody');
const rowsOf = (handle: Element) => [...(listOf(handle)?.querySelectorAll<HTMLElement>('[data-sort-id]') ?? [])];

/** Nearest box that scrolls up and down; nothing for the page itself. */
function scrollBoxOf(list: HTMLElement) {
  for (let box: HTMLElement | null = list; box && box !== document.body; box = box.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight + 1) return box;
  }
}

/** The row flies after the cursor, the neighbours step aside. The new order is saved once, on the drop. */
function dragRow(handle: HTMLElement, id: string, from: { x: number; y: number }, onMove: OnMove, isGrid?: boolean) {
  const list = listOf(handle)!;
  const rows = rowsOf(handle);
  const index = rows.findIndex((row) => row.dataset.sortId === id);
  const source = rows[index];
  const layer = createDragLayer(source);
  const { box } = layer;
  const scrollBox = scrollBoxOf(list);
  const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : DURATION;

  // Places are counted from the top of the list, so scrolling does not spoil them
  const listTop = () => list.getBoundingClientRect().top - list.scrollTop;
  const places = rows.map((row) => {
    const { left, top, height } = row.getBoundingClientRect();
    return { left, top: top - listTop(), height };
  });
  const gap = rows.length > 1 ? places[1].top - places[0].top - places[0].height : 0;
  const cursor = { ...from };
  let target = index;
  let frame = 0;
  let timer = 0;

  source.style.opacity = '0';
  rows.forEach((row) => row !== source && (row.style.transition = `transform ${duration}ms ease-out`));

  function placeTop() {
    const { top, height } = places[target];
    return listTop() + (target > index ? top + height - box.height : top);
  }
  const placeLeft = () => (isGrid ? places[target].left : box.left);

  /** Tiles: the nearest place is taken, the tiles between it and the old one move by one place. */
  function drawGrid() {
    const left = box.left + cursor.x - from.x;
    const top = box.top + cursor.y - from.y - listTop();
    const distances = places.map((place) => Math.hypot(place.left - left, place.top - top));
    target = distances.indexOf(Math.min(...distances));
    rows.forEach((row, i) => {
      if (row === source) return;
      const next = places[i > index && i <= target ? i - 1 : i < index && i >= target ? i + 1 : i];
      row.style.transform = `translate(${next.left - places[i].left}px, ${next.top - places[i].top}px)`;
    });
  }

  function drawRows() {
    const start = box.top + cursor.y - from.y - listTop();
    const end = start + box.height;
    // A neighbour steps aside when the edge of the row passes its middle
    const above = places.findIndex((place, i) => i < index && start < place.top + place.height / 2);
    const below = places.findLastIndex((place, i) => i > index && end > place.top + place.height / 2);
    target = above >= 0 ? above : below >= 0 ? below : index;

    rows.forEach((row, i) => {
      if (row === source) return;
      const shift = i > index && i <= target ? -1 : i < index && i >= target ? 1 : 0;
      row.style.transform = shift ? `translateY(${shift * (box.height + gap)}px)` : '';
    });
  }

  function draw() {
    const top = box.top + cursor.y - from.y;
    if (isGrid) drawGrid();
    else drawRows();
    layer.row.style.transform = `translate(${box.left + cursor.x - from.x}px, ${top}px)`;

    // The place is cut by the edges of a small list with its own scroll
    const limits = scrollBox?.getBoundingClientRect();
    const placeStart = Math.max(placeTop(), limits?.top ?? -Infinity);
    const placeEnd = Math.min(placeTop() + box.height, limits?.bottom ?? Infinity);
    layer.place.style.transform = `translate(${placeLeft()}px, ${placeStart}px)`;
    layer.place.style.height = `${Math.max(placeEnd - placeStart, 0)}px`;
  }

  /** Near the edge the list moves by itself, the closer the faster. */
  function scroll() {
    const limits = scrollBox?.getBoundingClientRect();
    const top = limits?.top ?? 0;
    const bottom = limits?.bottom ?? innerHeight;
    const edge = Math.min(EDGE, (bottom - top) / 5);
    const near = cursor.y < top + edge ? cursor.y - top - edge : Math.max(cursor.y - bottom + edge, 0);
    if (near) {
      const step = Math.max(-1, Math.min(1, near / edge)) * MAX_STEP;
      (scrollBox ?? window).scrollBy({ top: step, behavior: 'instant' });
      draw();
    }
    frame = requestAnimationFrame(scroll);
  }

  function clear() {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    layer.remove();
    rows.forEach((row) => {
      row.style.transition = 'none';
      row.style.transform = '';
      row.style.opacity = '';
    });
    // The rows already stand in the new order: they must not move once more
    void list.offsetHeight;
    rows.forEach((row) => (row.style.transition = ''));
    delete document.body.dataset.sorting;
  }

  draw();
  frame = requestAnimationFrame(scroll);

  return {
    move(x: number, y: number) {
      cursor.x = x;
      cursor.y = y;
      draw();
    },
    /** The row lands on its place, then the order changes. */
    drop(isSaved: boolean) {
      cancelAnimationFrame(frame);
      if (!isSaved) {
        cursor.x = from.x;
        cursor.y = from.y;
        draw();
      }
      layer.row.style.transition = `transform ${duration}ms ease-out`;
      layer.row.style.transform = `translate(${placeLeft()}px, ${placeTop()}px)`;
      timer = window.setTimeout(() => {
        const over = rows[target].dataset.sortId!;
        if (isSaved && target !== index) flushSync(() => onMove(id, over));
        clear();
      }, duration);
    },
    clear,
  };
}

/**
 * Sorting by a handle: mouse, finger and the arrow keys.
 * isGrid: tiles of the same size in several columns, not rows.
 * The list needs data-sort-list (a table body works without it), every row needs {...rowProps(id)}.
 */
export function useDragSort(onMove: OnMove, { isGrid }: { isGrid?: boolean } = {}) {
  const cancel = useRef<() => void>(undefined);
  useEffect(() => () => cancel.current?.(), []);

  function start(event: ReactPointerEvent<HTMLElement>, id: string) {
    if (event.button || !event.isPrimary || document.body.dataset.sorting) return;
    const handle = event.currentTarget;
    const from = { x: event.clientX, y: event.clientY };
    const controller = new AbortController();
    const { signal } = controller;
    let drag: ReturnType<typeof dragRow> | undefined;

    const move = ({ clientX, clientY }: PointerEvent) => {
      if (!drag && Math.hypot(clientX - from.x, clientY - from.y) < START) return;
      drag ??= dragRow(handle, id, from, onMove, isGrid);
      drag.move(clientX, clientY);
    };
    const stop = (isSaved: boolean) => {
      controller.abort();
      if (drag) drag.drop(isSaved);
      else delete document.body.dataset.sorting;
    };
    cancel.current = () => {
      if (!signal.aborted) delete document.body.dataset.sorting;
      controller.abort();
      drag?.clear();
      drag = undefined;
    };
    document.body.dataset.sorting = 'true';
    window.addEventListener('pointermove', move, { signal });
    window.addEventListener('pointerup', () => stop(true), { signal });
    window.addEventListener('pointercancel', () => stop(false), { signal });
    window.addEventListener('keydown', ({ key }) => key === 'Escape' && stop(false), { signal });
  }

  function handleKey(event: KeyboardEvent<HTMLElement>, id: string) {
    const shift = { ArrowUp: -1, ArrowDown: 1, ...(isGrid && { ArrowLeft: -1, ArrowRight: 1 }) }[event.key];
    if (!shift || document.body.dataset.sorting) return;
    event.preventDefault();
    const rows = rowsOf(event.currentTarget);
    const over = rows[rows.findIndex((row) => row.dataset.sortId === id) + shift];
    if (over) onMove(id, over.dataset.sortId!);
  }

  return {
    rowProps: (id: string) => ({ 'data-sort-id': id }),
    handleProps: (id: string) => ({
      onPointerDown: (event: ReactPointerEvent<HTMLElement>) => start(event, id),
      onKeyDown: (event: KeyboardEvent<HTMLElement>) => handleKey(event, id),
    }),
  };
}
