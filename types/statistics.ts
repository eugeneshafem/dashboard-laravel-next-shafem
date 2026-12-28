import type { IsoDate } from '@/lib/dates';

export type DayStats = {
  date: IsoDate;
  visitors: number;
  revenue: number;
  /** Orders of the day by status code: { new: 2, sent: 1 } */
  orders: Record<string, number>;
};

export type StatStatus = { code: string; name: string; color: string };

export type SoldProduct = {
  id: string;
  name: string;
  photo?: string;
  /** Pieces and money of every day with a sale. */
  sales: { date: IsoDate; count: number; sum: number }[];
};

export type Statistics = {
  online: number;
  /** The last day is today. */
  days: DayStats[];
  statuses: StatStatus[];
  products: SoldProduct[];
};
