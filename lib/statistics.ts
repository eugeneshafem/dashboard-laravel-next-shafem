// Totals of the statistics page and the scale of its chart.
import type { DateRange } from '@/components/ui/Calendar';
import type { DayStats, SoldProduct } from '@/types/statistics';
import type { IsoDate } from './dates';

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

export const orderCount = ({ orders }: Pick<DayStats, 'orders'>) => sum(Object.values(orders));

/** Cancelled orders bring no money, so they are not in the average. */
function averageOrder({ revenue, orders }: Pick<DayStats, 'revenue' | 'orders'>) {
  const paid = orderCount({ orders }) - (orders.cancelled ?? 0);
  return paid ? Math.round(revenue / paid) : undefined;
}

export type StatRow = {
  /** Undefined for the row with the totals. */
  date?: IsoDate;
  visitors: number;
  orders: number;
  revenue: number;
  average?: number;
};

export const dayRow = (day: DayStats): StatRow => ({
  date: day.date,
  visitors: day.visitors,
  orders: orderCount(day),
  revenue: day.revenue,
  average: averageOrder(day),
});

/** Orders of several days by status code. */
export function ordersByStatus(days: DayStats[]) {
  const total: Record<string, number> = {};
  for (const { orders } of days) {
    for (const [code, count] of Object.entries(orders)) total[code] = (total[code] ?? 0) + count;
  }
  return total;
}

export function totalRow(days: DayStats[]): StatRow {
  const orders = ordersByStatus(days);
  const revenue = sum(days.map((day) => day.revenue));
  return {
    visitors: sum(days.map((day) => day.visitors)),
    orders: orderCount({ orders }),
    revenue,
    average: averageOrder({ revenue, orders }),
  };
}

export const inRange = (date: IsoDate, range?: Required<DateRange>) =>
  !range || (date >= range.from && date <= range.to);

/** Products sold in the period, the biggest sum first. */
export const bestProducts = (products: SoldProduct[], range?: Required<DateRange>) =>
  products
    .map(({ sales, ...product }) => {
      const found = sales.filter(({ date }) => inRange(date, range));
      return { ...product, count: sum(found.map(({ count }) => count)), sum: sum(found.map((sale) => sale.sum)) };
    })
    .filter(({ count }) => count > 0)
    .sort((a, b) => b.sum - a.sum);

export type BestProduct = ReturnType<typeof bestProducts>[number];

/** Number of equal parts of the scale. */
const PARTS = 4;

/** Five round numbers from the biggest to zero: 80 000, 60 000 … 0. */
export function chartScale(max: number) {
  const least = Math.max(max / PARTS, 1);
  const power = 10 ** Math.floor(Math.log10(least));
  const step = ([1, 2, 5].find((n) => n * power >= least) ?? 10) * power;
  return Array.from({ length: PARTS + 1 }, (_, index) => step * (PARTS - index));
}

/** 20000 → «20 тис» */
export const shortNumber = (value: number) =>
  value >= 1000 ? `${String(value / 1000).replace('.', ',')} тис` : String(value);
