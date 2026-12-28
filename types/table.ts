import type { ReactNode } from 'react';

export type SortDirection = 'asc' | 'desc';
export type Sort = { key: string; direction: SortDirection };

export type Column<Row> = {
  key: string;
  title: ReactNode;
  /** Width in px. When the screen is wider, free space is shared in proportion. */
  width: number;
  cell: (row: Row) => ReactNode;
  sortable?: boolean;
  align?: 'left' | 'right';
  /** Stays in place while the rest of the table scrolls sideways. */
  pin?: 'left' | 'right';
  className?: string;
};
