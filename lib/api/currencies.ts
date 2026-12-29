// STUB: returns data from data/currencies.ts. BACKEND: replace the bodies with requests to the Laravel API.
import { SHOP_CURRENCIES } from '@/data/currencies';
import { dollarRate } from '@/lib/currencies';
import type { CurrencyCode, CurrencyRow } from '@/types/currency';

export async function getCurrencies(): Promise<CurrencyRow[]> {
  return SHOP_CURRENCIES;
}

/** Currencies a customer group can have. */
export async function getCurrencyCodes(): Promise<CurrencyCode[]> {
  return (await getCurrencies()).flatMap(({ code }) => code ?? []);
}

/** Price of a dollar in hryvnias for the top bar. */
export async function getDollarRate(): Promise<string | undefined> {
  return dollarRate(await getCurrencies());
}
