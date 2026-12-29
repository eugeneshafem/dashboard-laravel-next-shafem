// Currencies of the shop: names, signs, rates.
import type { Option } from '@/components/ui/OptionList';
import type { CurrencyCode, CurrencyRow } from '@/types/settings';

// CLIENT: these four currencies
export const CURRENCIES: { code: CurrencyCode; name: string; sign: string }[] = [
  { code: 'UAH', name: 'Гривня', sign: '₴' },
  { code: 'USD', name: 'Долар', sign: '$' },
  { code: 'EUR', name: 'Євро', sign: '€' },
  { code: 'PLN', name: 'Злотий', sign: 'zł' },
];

/** «Гривня, ₴» */
export function currencyLabel(code: CurrencyCode) {
  const currency = CURRENCIES.find((item) => item.code === code);
  return currency ? `${currency.name}, ${currency.sign}` : code;
}

export const currencyOptions = (codes: CurrencyCode[]): Option<CurrencyCode>[] =>
  CURRENCIES.filter(({ code }) => codes.includes(code)).map(({ code }) => ({
    value: code,
    label: currencyLabel(code),
  }));

/** «41,5» → 41.5. Empty or wrong text → 0. */
export const parseRate = (rate: string) => Number(rate.replace(',', '.')) || 0;

/** Keeps digits and one comma while typing. */
export const cleanRate = (text: string) =>
  text
    .replace(/\./g, ',')
    .replace(/[^\d,]/g, '')
    .replace(/(,.*),/g, '$1')
    .slice(0, 12);

/** Six digits are enough for a rate; 41.49997 after two conversions is 41.5 again. */
function roundRate(rate: number) {
  const short = Number(rate.toFixed(2));
  const isShort = Math.abs(short - rate) < rate * 0.00002;
  return String(isShort ? short : Number(rate.toPrecision(6))).replace('.', ',');
}

/** Another default currency: its rate becomes 1 and the others are counted again, so that prices stay the same. */
export function setDefaultCurrency(rows: CurrencyRow[], id: string): CurrencyRow[] {
  const base = parseRate(rows.find((row) => row.id === id)?.rate ?? '');
  if (!base) return rows;
  return rows.map((row) => {
    const rate = parseRate(row.rate);
    return { ...row, isDefault: row.id === id, rate: row.id === id ? '1' : rate ? roundRate(rate / base) : row.rate };
  });
}
