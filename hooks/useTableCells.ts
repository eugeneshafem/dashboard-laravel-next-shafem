'use client';

import { useRef, useState, type PointerEvent, type RefObject } from 'react';
import { SELECTED } from '@/lib/editorMedia';
import { boxOf, cellsIn, hasHeader, isJoined, stretch, type CellBox } from '@/lib/editorTable';

type Cell = HTMLTableCellElement;

export type TableState = { count: number; canSplit: boolean; hasHeader: boolean };

/** Chosen cells of a table in the editor: one under the cursor or several, by dragging, with Shift or by touches. */
export function useTableCells(area: RefObject<HTMLElement | null>) {
  const anchor = useRef<Cell | null>(null);
  const [state, setState] = useState<TableState | null>(null);
  /** On a phone dragging scrolls the page: while this is on, a touch adds cells. */
  const [isPicking, setIsPicking] = useState(false);

  const chosen = () => [...(area.current?.querySelectorAll<Cell>(`td[${SELECTED}], th[${SELECTED}]`) ?? [])];
  const tableOf = (cell?: Cell | null) => cell?.closest('table') ?? null;

  function cellAt(node: EventTarget | Node | null): Cell | null {
    const element = node instanceof Element ? node : node instanceof Node ? node.parentElement : null;
    const cell = element?.closest<Cell>('td, th') ?? null;
    return cell && area.current?.contains(cell) ? cell : null;
  }

  function mark(cells: Cell[]) {
    const old = chosen();
    old.forEach((cell) => !cells.includes(cell) && cell.removeAttribute(SELECTED));
    cells.forEach((cell) => cell.setAttribute(SELECTED, ''));
    const table = tableOf(cells[0]);
    if (!table) {
      anchor.current = null;
      setIsPicking(false);
      setState((current) => current && null);
      return;
    }
    setState({ count: cells.length, canSplit: cells.some(isJoined), hasHeader: hasHeader(table) });
  }

  function choose(cell: Cell | null) {
    anchor.current = cell;
    mark(cell ? [cell] : []);
  }

  /** Rectangle from the first cell to this one. */
  function extend(cell: Cell) {
    const table = tableOf(cell);
    if (!table || !anchor.current?.isConnected || tableOf(anchor.current) !== table) return choose(cell);
    mark(cellsIn(table, boxOf(table, [anchor.current, cell])));
  }

  /** Table, chosen cells and their box, if the cursor is in a table. */
  function current() {
    const cells = chosen();
    const table = tableOf(cells[0]);
    return table ? { table, cells, box: boxOf(table, cells) } : null;
  }

  function onPointerDown(event: PointerEvent) {
    const cell = cellAt(event.target);
    if (event.pointerType !== 'mouse' || event.button || !cell || (isPicking && anchor.current)) return;
    if (event.shiftKey && anchor.current && tableOf(anchor.current) === tableOf(cell)) extend(cell);
    else choose(cell);
    // The end may be outside the text. The cursor stays in the first cell, the browser selection is not needed
    window.addEventListener(
      'pointerup',
      () => {
        if (chosen().length > 1 && anchor.current) window.getSelection()?.collapse(anchor.current, 0);
      },
      { once: true },
    );
  }

  function onPointerMove(event: PointerEvent) {
    if (event.pointerType !== 'mouse' || event.buttons !== 1 || !anchor.current) return;
    const cell = cellAt(event.target);
    if (!cell || tableOf(cell) !== tableOf(anchor.current)) return;
    if (cell !== anchor.current || chosen().length > 1) extend(cell);
  }

  return {
    state,
    isPicking,
    setIsPicking,
    chosen,
    current,
    choose,
    /** Follows the cursor of the text. Several chosen cells stay while it is in one of them. */
    follow(node: Node | null) {
      const cell = cellAt(node);
      const cells = chosen();
      // The touch is not over: onTouch adds the cell
      if (isPicking && cell && anchor.current) return;
      if (cell && cells.length > 1 && cells.includes(cell)) mark(cells);
      else choose(cell);
    },
    chooseBox(kind: 'row' | 'column' | 'table' | CellBox) {
      const now = current();
      if (!now) return;
      const box = typeof kind === 'string' ? stretch(now.table, now.box, kind) : kind;
      const cells = cellsIn(now.table, box);
      anchor.current = cells[0] ?? null;
      mark(cells);
    },
    onTouch(target: EventTarget) {
      const cell = cellAt(target);
      if (isPicking && cell) extend(cell);
    },
    pointerProps: { onPointerDown, onPointerMove },
  };
}
