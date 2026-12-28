// Helpers of the catalogue: sale dates, translations, word forms.
import type { CatalogProduct, PriceGroup, Sale, Translated } from '@/types/catalog';
import { today } from './dates';

export const PRODUCT_WORDS = ['товар', 'товари', 'товарів'] as const;

export const PRICE_GROUPS: { key: PriceGroup; title: string }[] = [
  { key: 'retail', title: 'Роздріб' },
  { key: 'wholesale', title: 'Опт' },
];

/** «до 31.12» for a running sale, «з 02.01» for a future one. */
export function saleNote({ from, to }: Sale) {
  const short = (iso: string) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}`;
  if (from && from > today()) return `з ${short(from)}`;
  return to ? `до ${short(to)}` : '';
}

export const translatedCodes = (name: Translated) => [
  'UA' as const,
  ...(name.ru ? ['RU' as const] : []),
  ...(name.en ? ['EN' as const] : []),
];

export const stockLabel = ({ stock }: Pick<CatalogProduct, 'stock'>) =>
  stock > 0 ? 'Є в наявності' : 'Немає в наявності';
