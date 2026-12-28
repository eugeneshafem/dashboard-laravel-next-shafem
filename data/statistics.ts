// STUB: statistics until the Laravel API is ready. The numbers are from the design; the last day is always today.
import type { StatStatus } from '@/types/statistics';
import { PRODUCTS } from './products';

export const ONLINE = 7;

/** Colours of the bars: the badges of the grey and light green statuses would not be seen on a grey line. */
export const STAT_STATUSES: StatStatus[] = [
  { code: 'new', name: 'Нове', color: '#F2A100' },
  { code: 'progress', name: 'В обробці', color: '#9AA5A1' },
  { code: 'sent', name: 'Відправлено', color: '#A9D8C1' },
  { code: 'done', name: 'Виконано', color: '#06780F' },
  { code: 'cancelled', name: 'Скасовано', color: '#D90009' },
];

/** Earned, visitors and orders by status. The oldest day first. */
export const DAYS: [revenue: number, visitors: number, orders: Record<string, number>][] = [
  [12400, 264, { done: 1 }],
  [21800, 281, { done: 2 }],
  [18900, 302, { done: 2 }],
  [9800, 247, { done: 1 }],
  [41200, 318, { done: 3 }],
  [0, 226, { cancelled: 1 }],
  [24600, 259, { done: 2 }],
  [37850, 291, { done: 2 }],
  [19300, 288, { done: 2 }],
  [6350, 231, { done: 1 }],
  [27400, 274, { done: 2 }],
  [22100, 263, { done: 2 }],
  [46700, 325, { done: 3 }],
  [14000, 242, { done: 1 }],
  [25900, 279, { done: 2 }],
  [8400, 236, { done: 1 }],
  [31200, 268, { done: 2 }],
  [52300, 331, { done: 3 }],
  [18750, 277, { done: 1, cancelled: 1 }],
  [12600, 248, { done: 1 }],
  [23400, 290, { done: 2 }],
  [28100, 343, { done: 1, sent: 1 }],
  [16900, 256, { done: 1, sent: 1 }],
  [49200, 261, { done: 1 }],
  [2150, 298, { done: 1 }],
  [0, 334, { cancelled: 1 }],
  [8400, 352, { done: 1 }],
  [28900, 276, { sent: 1 }],
  [25250, 241, { sent: 2 }],
  [66960, 318, { new: 2, progress: 1 }],
];

/** Price with discounts and how many days ago each piece was sold. */
export const SALES = [
  { ...PRODUCTS.cabin120, price: 24600, daysAgo: [0, 6, 9, 12, 17, 21, 25] },
  { ...PRODUCTS.cabin90, price: 17010, daysAgo: [0, 2, 8, 11, 13, 17, 22, 26] },
  {
    id: 'AQ-1050',
    name: 'Душова кабіна 100×100 см, матове скло',
    photo: PRODUCTS.cabin90.photo,
    price: 21000,
    daysAgo: [2, 10, 14, 19, 25],
  },
  { ...PRODUCTS.door, price: 8820, daysAgo: [1, 3, 7, 9, 12, 16, 18, 23, 28] },
  { ...PRODUCTS.system, price: 6350, daysAgo: [0, 1, 8, 12, 15, 20, 24, 27] },
  { ...PRODUCTS.tray, price: 4200, daysAgo: [0, 3, 4, 7, 9, 11, 13, 17, 19, 22, 29] },
  { ...PRODUCTS.mixer, price: 2150, daysAgo: [1, 3, 5, 7, 8, 10, 12, 14, 15, 17, 21, 23, 26, 28] },
];
