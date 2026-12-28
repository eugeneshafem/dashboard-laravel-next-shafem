// Texts of the promo codes: discount, period, usage, groups.
import type { Option } from '@/components/ui/OptionList';
import type { PromoCode } from '@/types/promo-codes';
import { formatDate, today } from './dates';
import { formatNumber, formatPrice } from './format';

export const PROMO_GROUPS: Option[] = [
  { value: '', label: 'Усі' },
  { value: 'retail', label: 'Роздріб' },
  { value: 'wholesale', label: 'Опт' },
];

/** Empty value: the code works for all the buyers. */
export const promoGroup = ({ groups }: Pick<PromoCode, 'groups'>) => (groups.length === 1 ? groups[0] : '');

export const promoGroupLabel = (code: PromoCode) =>
  PROMO_GROUPS.find(({ value }) => value === promoGroup(code))?.label ?? '';

export const DISCOUNT_TYPES: { value: PromoCode['discount']['type']; label: string; unit: string }[] = [
  { value: 'percent', label: 'Відсоток, %', unit: '%' },
  { value: 'sum', label: 'Сума, ₴', unit: '₴' },
];

/** «−10 %», «−500 ₴» */
export const discountLabel = ({ discount: { type, value } }: PromoCode) =>
  `−${type === 'percent' ? `${formatNumber(value)}\u00A0%` : formatPrice(value)}`;

export function promoPeriod({ from, to }: Pick<PromoCode, 'from' | 'to'>) {
  if (from && to) return `${formatDate(from)} – ${formatDate(to)}`;
  if (from) return `З ${formatDate(from)}`;
  if (to) return `До ${formatDate(to)}`;
  return 'Безстроково';
}

export function promoStage({ from, to }: Pick<PromoCode, 'from' | 'to'>): 'waiting' | 'finished' | 'open' {
  const now = today();
  if (to && to < now) return 'finished';
  return from && from > now ? 'waiting' : 'open';
}

/** «34 з 100» or «21» when there is no limit. */
export const promoUsage = ({ usage, limit }: PromoCode) =>
  limit ? `${formatNumber(usage.count)} з ${formatNumber(limit)}` : formatNumber(usage.count);

export const PROMO_WORDS = ['промокод', 'промокоди', 'промокодів'] as const;

export const emptyPromoCode = (): PromoCode => ({
  id: '',
  name: '',
  description: '',
  discount: { type: 'percent', value: 0 },
  minSum: 0,
  limit: 0,
  perCustomer: 0,
  groups: ['retail', 'wholesale'],
  isActive: true,
  usage: { count: 0, discounts: 0, orders: 0 },
});

/** Letters and digits that are easy to tell apart. */
const SIGNS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** A random code that is not taken yet. */
export function generateCode(taken: readonly string[]): string {
  const code = Array.from({ length: 8 }, () => SIGNS[Math.floor(Math.random() * SIGNS.length)]).join('');
  return taken.includes(code) ? generateCode(taken) : code;
}
