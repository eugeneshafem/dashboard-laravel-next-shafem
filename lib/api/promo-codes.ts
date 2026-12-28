// STUB: reads the files from data/. BACKEND: replace the bodies with requests to the Laravel API.
import { PROMO_CODES } from '@/data/promo-codes';
import type { PromoCode } from '@/types/promo-codes';

export async function getPromoCodes(): Promise<PromoCode[]> {
  return PROMO_CODES;
}

export async function getPromoCode(id: string): Promise<PromoCode | undefined> {
  return PROMO_CODES.find((code) => code.id === id);
}

/** Codes that cannot be used again. */
export async function getTakenCodes(exceptId?: string): Promise<string[]> {
  return PROMO_CODES.filter(({ id }) => id !== exceptId).map(({ name }) => name);
}
