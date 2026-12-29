// STUB: customers until the Laravel API is ready. The first twelve are from the design, the people are not real.
import { CITIES } from '@/data/delivery';
import { ORDERS } from '@/data/orders';
import { addDays } from '@/lib/dates';
import type { Customer, CustomerOrder, GroupRecord } from '@/types/customers';

const blank = { company: '', group: 'retail', city: '', branch: '', address: '', comment: '' } as const;

const BASE: Customer[] = [
  {
    ...blank,
    id: '162',
    firstName: 'Ірина',
    lastName: 'Коваленко',
    phone: '+380 67 000 14 82',
    email: 'iryna@example.com',
    orders: 3,
    total: 41560,
    registeredAt: '2026-08-14',
    city: 'Київ',
  },
  {
    ...blank,
    id: '248',
    firstName: 'Андрій',
    lastName: 'Шевчук',
    phone: '+380 50 000 21 37',
    email: 'andriy@example.com',
    orders: 1,
    total: 9800,
    registeredAt: '2026-12-26',
    city: 'Львів',
    branch: 'Відділення №3',
  },
  {
    ...blank,
    id: '221',
    firstName: 'Олена',
    lastName: 'Бондар',
    phone: '+380 63 000 45 10',
    email: 'olena@example.com',
    orders: 2,
    total: 37300,
    registeredAt: '2026-11-03',
    city: 'Одеса',
    address: 'вул. Прикладна, 8, кв. 14',
  },
  {
    ...blank,
    id: '28',
    firstName: 'Віктор',
    lastName: 'Гончар',
    phone: '+380 50 000 80 73',
    email: 'viktor@example.com',
    company: 'ТОВ «Сантех Плюс»',
    group: 'wholesale',
    orders: 18,
    total: 486200,
    registeredAt: '2026-02-11',
    city: 'Київ',
    branch: 'Відділення №12',
    comment: 'Працює за договором, документи потрібні в кожному замовленні.',
  },
  {
    ...blank,
    id: '247',
    firstName: 'Максим',
    lastName: 'Ткаченко',
    phone: '+380 97 000 73 64',
    email: 'maksym@example.com',
    orders: 1,
    total: 6350,
    registeredAt: '2026-12-25',
    city: 'Дніпро',
  },
  {
    ...blank,
    id: '106',
    firstName: 'Наталія',
    lastName: 'Мельник',
    phone: '+380 66 000 08 55',
    email: 'natalia@example.com',
    orders: 4,
    total: 62700,
    registeredAt: '2026-05-30',
    city: 'Харків',
  },
  {
    ...blank,
    id: '54',
    firstName: 'Сергій',
    lastName: 'Кравець',
    phone: '+380 68 000 91 26',
    email: 'serhii@example.com',
    company: 'ФОП Кравець С. О.',
    group: 'wholesale',
    orders: 11,
    total: 274900,
    registeredAt: '2026-03-19',
    city: 'Вінниця',
  },
  {
    ...blank,
    id: '179',
    firstName: 'Юлія',
    lastName: 'Савченко',
    phone: '+380 95 000 33 09',
    email: 'yulia@example.com',
    orders: 2,
    total: 14750,
    registeredAt: '2026-09-07',
    city: 'Полтава',
  },
  {
    ...blank,
    id: '246',
    firstName: '',
    lastName: '',
    phone: '+380 73 000 62 18',
    email: 'buyer214@example.com',
    orders: 0,
    total: 0,
    registeredAt: '2026-12-22',
  },
  {
    ...blank,
    id: '119',
    firstName: 'Тетяна',
    lastName: 'Романюк',
    phone: '+380 67 000 50 64',
    email: 'tetiana@example.com',
    company: 'ТОВ «Дім і ванна»',
    group: 'wholesale',
    orders: 7,
    total: 158400,
    registeredAt: '2026-06-16',
    city: 'Луцьк',
  },
  {
    ...blank,
    id: '197',
    firstName: 'Олег',
    lastName: 'Савчук',
    phone: '+380 93 000 17 40',
    email: 'oleh@example.com',
    orders: 1,
    total: 4200,
    registeredAt: '2026-10-02',
    city: 'Рівне',
  },
  {
    ...blank,
    id: '149',
    firstName: 'Марина',
    lastName: 'Бойко',
    phone: '+380 96 000 58 31',
    email: 'maryna@example.com',
    orders: 2,
    total: 11930,
    registeredAt: '2026-07-28',
    city: 'Черкаси',
  },
];

// The design shows «248 customers, 17 of them wholesale». The rest is made so that the numbers match.
const FIRST_NAMES = ['Анна', 'Роман', 'Софія', 'Тарас', 'Дарина', 'Євген', 'Людмила', 'Назар', 'Вікторія', 'Микола'];
const LAST_NAMES = ['Поліщук', 'Литвиненко', 'Гаврилюк', 'Кузьменко', 'Захарчук', 'Іваненко', 'Марчук'];
const PHONE_CODES = ['67', '50', '63', '97', '66', '68', '95'];
const ORDER_COUNTS = [1, 2, 1, 3, 1, 2, 1, 0, 1, 4];

const taken = new Set(BASE.map(({ id }) => Number(id)));
const REST = Array.from({ length: 245 }, (_, index) => index + 1)
  .filter((id) => !taken.has(id))
  .map((id, index): Customer => {
    const isWholesale = index % 17 === 5;
    const firstName = FIRST_NAMES[id % FIRST_NAMES.length];
    const lastName = LAST_NAMES[id % LAST_NAMES.length];
    const digits = String(1000 + ((id * 37) % 9000));
    const orders = isWholesale ? 5 + (id % 9) : ORDER_COUNTS[id % ORDER_COUNTS.length];
    return {
      ...blank,
      id: String(id),
      firstName,
      lastName,
      phone: `+380 ${PHONE_CODES[id % PHONE_CODES.length]} 000 ${digits.slice(0, 2)} ${digits.slice(2)}`,
      email: `customer${id}@example.com`,
      company: isWholesale ? `ФОП ${lastName} ${firstName[0]}.` : '',
      group: isWholesale ? 'wholesale' : 'retail',
      orders,
      total: orders * (2150 + ((id * 791) % 280) * 50),
      registeredAt: addDays('2026-01-05', Math.floor(((id - 1) * 336) / 245)),
      city: CITIES[id % CITIES.length],
      branch: id % 3 ? `Відділення №${1 + (id % 24)}` : '',
      address: id % 3 ? '' : `вул. Прикладна, ${1 + (id % 60)}`,
    };
  });

/** From the newest customer to the oldest one, after the rows of the design. */
export const CUSTOMERS: Customer[] = [...BASE, ...REST.reverse()];

/** Orders the design shows on the customer pages. */
const past = (id: string, date: string, total: number): CustomerOrder => ({
  id,
  date,
  total,
  status: 'done',
  payment: 'paid',
});
const KNOWN: Record<string, CustomerOrder[]> = {
  '221': [past('10312', '2026-11-03', 6350)],
  '28': [
    past('10421', '2026-12-08', 31600),
    past('10388', '2026-11-25', 18400),
    past('10340', '2026-11-12', 27900),
    past('10296', '2026-10-29', 22750),
  ],
};

const usedNumbers = new Set([...ORDERS, ...Object.values(KNOWN).flat()].map(({ id }) => Number(id)));
const DAY = 24 * 60 * 60 * 1000;
const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY);

/** Adds older orders until their number and sum match the row of the list. */
function ordersOf(customer: Customer): CustomerOrder[] {
  const listed = ORDERS.filter(({ buyer }) => buyer.phone === customer.phone).map((order) => ({
    id: order.id,
    date: order.createdAt.slice(0, 10),
    status: order.status,
    payment: order.payment.state,
    total: order.total,
  }));
  const known = customer.orders ? [...listed, ...(KNOWN[customer.id] ?? [])] : [];
  const count = customer.orders - known.length;
  let left = customer.total - known.reduce((sum, order) => sum + order.total, 0);
  const last = known.at(-1)?.date ?? '2026-12-15';
  const step = daysBetween(customer.registeredAt, last) / Math.max(1, count);
  const older = Array.from({ length: count }, (_, index) => {
    const rest = count - index;
    const share = 0.7 + ((index * 3) % 7) / 10;
    const total = rest === 1 ? left : Math.round((left / rest) * Math.min(share, 1.3) * 0.02) * 50;
    left -= total;
    const date = addDays(customer.registeredAt, Math.floor(step * (rest - 1)));
    let number = 10468 - Math.round(daysBetween(date, '2026-12-16') * 3.2);
    while (usedNumbers.has(number)) number -= 1;
    usedNumbers.add(number);
    return past(String(number), date, total);
  });
  return [...known, ...older];
}

export const CUSTOMER_ORDERS: Record<string, CustomerOrder[]> = Object.fromEntries(
  CUSTOMERS.map((customer) => [customer.id, ordersOf(customer)]),
);

/** The ids are the groups of the customers and of the prices: types/customers.ts. */
export const CUSTOMER_GROUP_RECORDS: Omit<GroupRecord, 'customers'>[] = [
  { id: 'retail', name: 'Роздріб', currency: 'UAH' },
  { id: 'wholesale', name: 'Опт', currency: 'USD' },
];
