// STUB: counts from data/statistics.ts. BACKEND: replace the body with a request to the Laravel API.
import { DAYS, ONLINE, SALES, STAT_STATUSES } from '@/data/statistics';
import { addDays } from '@/lib/dates';
import type { Statistics } from '@/types/statistics';

/** Today in the shop: the server clock runs on UTC. The Swedish format is 2026-12-28. */
const shopToday = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Kyiv' });

export async function getStatistics(): Promise<Statistics> {
  const now = shopToday();
  return {
    online: ONLINE,
    days: DAYS.map(([revenue, visitors, orders], index) => ({
      date: addDays(now, index + 1 - DAYS.length),
      revenue,
      visitors,
      orders,
    })),
    statuses: STAT_STATUSES,
    products: SALES.map(({ id, name, photo, price, daysAgo }) => ({
      id,
      name,
      photo,
      sales: daysAgo.map((days) => ({ date: addDays(now, -days), count: 1, sum: price })),
    })),
  };
}
