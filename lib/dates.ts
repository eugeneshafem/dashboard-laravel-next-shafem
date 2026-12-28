// Dates are kept as YYYY-MM-DD strings: they are safe in the address bar and do not depend on the time zone.
export type IsoDate = string;

const MONTHS = [
  'Січень',
  'Лютий',
  'Березень',
  'Квітень',
  'Травень',
  'Червень',
  'Липень',
  'Серпень',
  'Вересень',
  'Жовтень',
  'Листопад',
  'Грудень',
];

export const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];

export function toIso(date: Date): IsoDate {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function fromIso(iso: IsoDate): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export const today = (): IsoDate => toIso(new Date());

/** Today in the shop: the server clock runs on UTC. The Swedish format is 2026-12-28. */
export const shopToday = (): IsoDate => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Kyiv' });

export function addDays(iso: IsoDate, days: number): IsoDate {
  const date = fromIso(iso);
  date.setDate(date.getDate() + days);
  return toIso(date);
}

export function addMonths(iso: IsoDate, months: number): IsoDate {
  const date = fromIso(iso);
  return toIso(new Date(date.getFullYear(), date.getMonth() + months, 1));
}

/** 2026-12-08 → 08.12.2026 */
export const formatDate = (iso: IsoDate) => iso.split('-').reverse().join('.');

/** 08.12 – 24.12.2026; both years are shown when they differ. */
export function formatRange(from: IsoDate, to: IsoDate) {
  if (from === to) return formatDate(from);
  const start = from.slice(0, 4) === to.slice(0, 4) ? formatDate(from).slice(0, 5) : formatDate(from);
  return `${start} – ${formatDate(to)}`;
}

export const monthTitle = (iso: IsoDate) => `${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`;

/** Weeks of the month, Monday first, with the days of the neighbouring months. */
export function monthWeeks(iso: IsoDate): IsoDate[][] {
  const first = fromIso(`${iso.slice(0, 7)}-01`);
  const shift = (first.getDay() + 6) % 7;
  const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const start = addDays(toIso(first), -shift);
  return Array.from({ length: Math.ceil((shift + days) / 7) }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => addDays(start, w * 7 + d)),
  );
}

/** 2026-12-26T18:42 → 18:42 */
export const formatTime = (moment: string) => moment.slice(11, 16);

/** 2026-12-26T18:42 → 26.12.2026 */
export const formatDay = (moment: string) => formatDate(moment.slice(0, 10));

/** 2026-12-26T18:42 → «26.12.2026 18:42» */
export const formatMoment = (moment: string, separator = ' ') =>
  `${formatDay(moment)}${separator}${formatTime(moment)}`;

/** Current moment in the form of the API: 2026-12-26T18:42 */
export const toMoment = (date: Date) =>
  `${toIso(date)}T${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
