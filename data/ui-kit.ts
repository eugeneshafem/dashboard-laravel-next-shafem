// STUB: rows for the component gallery at /ui-kit
export type DemoStatus = 'new' | 'progress' | 'sent' | 'done' | 'cancelled';

export type DemoOrder = {
  id: string;
  date: string;
  buyer: string;
  phone: string;
  payment: string;
  isPaid: boolean;
  status: DemoStatus;
  total: number;
};

const STATUSES: DemoStatus[] = ['new', 'progress', 'sent', 'done', 'cancelled'];
const BUYERS = ['Олена Коваль', 'Іван Шевчук', 'Марія Бондар', 'Андрій Мельник'];

export const DEMO_ORDERS: DemoOrder[] = Array.from({ length: 14 }, (_, i) => ({
  id: String(10482 - i),
  date: `${String(24 - i).padStart(2, '0')}.12.2026`,
  buyer: BUYERS[i % BUYERS.length],
  phone: '+380 00 000 00 00',
  payment: i % 3 ? 'Накладений платіж' : 'Оплата карткою',
  isPaid: i % 3 === 0,
  status: STATUSES[i % STATUSES.length],
  total: 26210 - i * 1340,
}));
