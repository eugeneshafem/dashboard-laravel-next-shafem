// STUB: currencies of the shop until the Laravel API is ready. The rates are examples.
import type { CurrencyRow } from '@/types/currency';

export const SHOP_CURRENCIES: CurrencyRow[] = [
  { id: '1', code: 'UAH', rate: '1', isDefault: true },
  // CLIENT: 45, the top bar shows it
  { id: '2', code: 'USD', rate: '45', isDefault: false },
  { id: '3', code: 'EUR', rate: '48,9', isDefault: false },
  { id: '4', code: 'PLN', rate: '12', isDefault: false },
];
