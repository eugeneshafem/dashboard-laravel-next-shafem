'use client';

import { Fragment, useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { TEXT } from '@/config/texts';
import type { Selection } from '@/hooks/useSelection';
import { cn } from '@/lib/cn';
import type { Column, Sort } from '@/types/table';
import { Checkbox } from './Checkbox';
import { UrlLink } from './UrlLink';

type DataTableProps<Row> = {
  /** Table name for screen readers. */
  label: string;
  columns: Column<Row>[];
  rows: Row[];
  rowId: (row: Row) => string;
  /** Row name for the checkbox: «№10482». */
  rowName: (row: Row) => string;
  selection?: Selection;
  /** Rows without a checkbox: the home page. */
  isLocked?: (row: Row) => boolean;
  sort?: Sort;
  /** Address of the same page with another sorting. */
  sortHref?: (key: string) => string;
  /** Content under an opened row. */
  expanded?: {
    ids: ReadonlySet<string>;
    render: (row: Row) => ReactNode;
    /** The row itself keeps its colour. */ isRowPlain?: boolean;
  };
  /** The same row on a phone. */
  card: (row: Row) => ReactNode;
  /** Grey row at the bottom: sums of the columns. */
  total?: Row;
  /** Shown instead of the rows when there are none. */
  empty?: ReactNode;
  /** Row height in px from the design of the page. */
  rowHeight?: number;
  /** Side padding of 20px instead of 14px before the checkboxes. */
  isRoomy?: boolean;
  /** Table inside a card: no frame of its own. */
  isFlush?: boolean;
  /** Extra attributes of a row: dragging. */
  rowProps?: (row: Row) => { 'data-sort-id': string };
  /** Green rows: just added. */
  isMarked?: (row: Row) => boolean;
  className?: string;
};

/** Table on a computer, cards on a phone. On laptops the middle columns scroll between the pinned ones. */
export function DataTable<Row>({
  label,
  columns,
  rows,
  rowId,
  rowName,
  selection,
  isLocked,
  sort,
  sortHref,
  expanded,
  card,
  total,
  empty,
  rowHeight = 56,
  isRoomy,
  isFlush,
  rowProps,
  isMarked,
  className,
}: DataTableProps<Row>) {
  const scroller = useRef<HTMLDivElement>(null);
  const checkWidth = selection ? (isRoomy ? 50 : 44) : 0;
  const minWidth = columns.reduce((sum, column) => sum + column.width, checkWidth);
  const ids = rows.filter((row) => !isLocked?.(row)).map(rowId);

  const isEmpty = !rows.length && Boolean(empty);

  // Shadows of the pinned columns appear only when something is hidden under them.
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const update = () => {
      el.dataset.scrolledLeft = String(el.scrollLeft > 0);
      el.dataset.scrolledRight = String(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    // Another set of columns changes only the table inside, not its frame
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    el.addEventListener('scroll', update, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener('scroll', update);
    };
  }, [isEmpty]);

  /** Sticky offset of a pinned column and its shadow edge. */
  function pin(index: number): { className?: string; style?: CSSProperties } {
    const side = columns[index].pin;
    if (!side) return {};
    const isLeft = side === 'left';
    const before = isLeft ? columns.slice(0, index) : columns.slice(index + 1);
    const offset = before.reduce((sum, column) => sum + column.width, isLeft ? checkWidth : 0);
    const isEdge = columns[index + (isLeft ? 1 : -1)]?.pin !== side;
    return {
      className: cn('sticky z-2 bg-inherit', isEdge && (isLeft ? 'table-pin-left' : 'table-pin-right')),
      style: { [side]: offset },
    };
  }

  const pinned = (side: 'left' | 'right') =>
    columns.reduce((sum, column) => sum + (column.pin === side ? column.width : 0), side === 'left' ? checkWidth : 0);
  const checkClass = cn(
    isRoomy ? 'pl-5' : 'pl-3.5',
    'align-middle',
    columns[0].pin === 'left' ? 'sticky left-0 z-2 bg-inherit' : 'relative',
  );

  if (isEmpty) return <>{empty}</>;

  return (
    <div className={cn('data-table', className)}>
      <div
        className={cn(
          'overflow-hidden border-line bg-surface-table max-lg:hidden',
          isFlush ? 'rounded-b-12 border-t' : 'rounded-9 border',
        )}
        style={{ '--pin-left': `${pinned('left')}px`, '--pin-right': `${pinned('right')}px` } as CSSProperties}
      >
        <div ref={scroller} className="table-scroll relative [container-type:inline-size]">
          <table className="w-full table-fixed border-separate border-spacing-0 text-left" style={{ minWidth }}>
            <caption className="sr-only">{label}</caption>
            <colgroup>
              {selection && <col style={{ width: checkWidth }} />}
              {columns.map((column) => (
                <col key={column.key} style={column.isFluid ? undefined : { width: column.width }} />
              ))}
            </colgroup>
            <thead>
              <tr className="h-[43px] bg-surface-table [&>th]:border-b [&>th]:border-line">
                {selection && (
                  <th scope="col" className={checkClass}>
                    <Checkbox
                      isCell
                      aria-label={TEXT.selectAll}
                      checked={ids.length > 0 && ids.every(selection.has)}
                      isMixed={ids.some(selection.has) && !ids.every(selection.has)}
                      onChange={() => selection.toggleAll(ids)}
                    />
                  </th>
                )}
                {columns.map((column, index) => {
                  const isSorted = sort?.key === column.key;
                  const { className: pinClass, style } = pin(index);
                  return (
                    <th
                      key={column.key}
                      scope="col"
                      style={style}
                      aria-sort={isSorted ? (sort.direction === 'asc' ? 'ascending' : 'descending') : undefined}
                      className={cn(
                        'px-2 text-13 font-semibold',
                        column.align === 'right' && 'text-right',
                        column.className,
                        pinClass,
                      )}
                    >
                      {column.sortable && sortHref ? (
                        <UrlLink href={sortHref(column.key)} className="whitespace-nowrap">
                          {column.title}{' '}
                          <span aria-hidden="true" className="text-ink-muted">
                            {isSorted ? (sort.direction === 'asc' ? '↑' : '↓') : '↑↓'}
                          </span>
                        </UrlLink>
                      ) : (
                        column.title
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const id = rowId(row);
                const isSelected = selection?.has(id);
                const isExpanded = expanded?.ids.has(id);
                return (
                  <Fragment key={id}>
                    <tr
                      {...rowProps?.(row)}
                      style={{ height: rowHeight }}
                      className={cn(
                        '[&:not(:last-child)>td]:border-b [&>td]:border-line',
                        isSelected || isMarked?.(row)
                          ? 'bg-row-selected'
                          : isExpanded && !expanded?.isRowPlain
                            ? 'bg-row-expanded'
                            : 'bg-surface-table hover:bg-row-hover',
                      )}
                    >
                      {selection && (
                        <td className={checkClass}>
                          {!isLocked?.(row) && (
                            <Checkbox
                              isCell
                              aria-label={`Вибрати ${rowName(row)}`}
                              checked={isSelected}
                              onChange={() => selection.toggle(id)}
                            />
                          )}
                        </td>
                      )}
                      {columns.map((column, index) => {
                        const { className: pinClass, style } = pin(index);
                        return (
                          <td
                            key={column.key}
                            style={style}
                            className={cn(
                              'px-2 align-middle',
                              column.align === 'right' && 'text-right',
                              column.className,
                              pinClass,
                            )}
                          >
                            {column.cell(row)}
                          </td>
                        );
                      })}
                    </tr>
                    {isExpanded && (
                      <tr className="bg-row-expanded [&:not(:last-child)>td]:border-b [&>td]:border-line">
                        <td colSpan={columns.length + (selection ? 1 : 0)}>
                          {/* Stays in the visible part when the table scrolls sideways */}
                          <div className="sticky left-0 w-[100cqi]">{expanded?.render(row)}</div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
            {total && (
              <tfoot>
                <tr
                  className="bg-surface-switch font-semibold [&>td]:border-t [&>td]:border-line"
                  style={{ height: rowHeight }}
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={cn(
                        'px-2 align-middle',
                        column.align === 'right' && 'text-right',
                        column.className,
                        '!font-semibold',
                      )}
                    >
                      {column.cell(total)}
                    </td>
                  ))}
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
      <ul
        data-sort-list={rowProps ? '' : undefined}
        className={cn('flex flex-col gap-3.5 lg:hidden', isFlush && 'px-4 pb-4 pt-3.5')}
      >
        {rows.map((row) => (
          <li key={rowId(row)} {...rowProps?.(row)}>
            {card(row)}
          </li>
        ))}
        {total && <li>{card(total)}</li>}
      </ul>
    </div>
  );
}

type TwoLinesProps = {
  title: ReactNode;
  note?: ReactNode;
  isStrong?: boolean;
  /** Icon after the title. It is outside the cut text, so its hint is not cut off. */
  mark?: ReactNode;
};

/** Two lines in a table cell: the main text and a grey note. */
export function TwoLines({ title, note, isStrong, mark }: TwoLinesProps) {
  const text = <div className={cn('min-w-0 truncate', isStrong && 'font-medium')}>{title}</div>;
  return (
    <div className="two-lines min-w-0">
      {mark ? (
        <div className="flex items-center gap-2">
          {text}
          {mark}
        </div>
      ) : (
        text
      )}
      {note && <div className="truncate text-11.5 leading-[16px] text-ink-secondary">{note}</div>}
    </div>
  );
}

const DOTS = { green: 'bg-status-done', yellow: 'bg-status-new', grey: 'bg-ink-muted', red: 'bg-danger' };

/** Coloured dot with a caption: payment state. */
export function StateDot({ tone, children }: { tone: keyof typeof DOTS; children: ReactNode }) {
  return (
    <span className="state-dot inline-flex items-center gap-[7px]">
      <span className={cn('size-[7px] shrink-0 rounded-full max-lg:size-2', DOTS[tone])} />
      {children}
    </span>
  );
}
