import type { Metadata } from 'next';
import { PromoCodeEditor } from '@/components/sections/promo-codes/PromoCodeEditor';
import { getTakenCodes } from '@/lib/api/promo-codes';
import { emptyPromoCode } from '@/lib/promoCodeOptions';

export const metadata: Metadata = { title: 'Новий промокод' };

export default async function NewPromoCodePage() {
  return <PromoCodeEditor code={emptyPromoCode()} takenCodes={await getTakenCodes()} />;
}
