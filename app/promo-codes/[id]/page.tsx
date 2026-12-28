import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PromoCodeEditor } from '@/components/sections/promo-codes/PromoCodeEditor';
import { getPromoCode, getTakenCodes } from '@/lib/api/promo-codes';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await getPromoCode((await params).id))?.name ?? 'Промокод' };
}

export default async function PromoCodePage({ params }: Props) {
  const { id } = await params;
  const [code, takenCodes] = await Promise.all([getPromoCode(id), getTakenCodes(id)]);
  if (!code) notFound();
  return <PromoCodeEditor key={id} code={code} takenCodes={takenCodes} />;
}
