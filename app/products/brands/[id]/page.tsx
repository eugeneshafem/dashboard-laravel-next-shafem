import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BrandEditor } from '@/components/sections/brands/BrandEditor';
import { getBrandForm } from '@/lib/api/catalog';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await getBrandForm((await params).id))?.name.uk ?? 'Бренд' };
}

export default async function BrandPage({ params }: Props) {
  const { id } = await params;
  const form = await getBrandForm(id);
  if (!form) notFound();
  return <BrandEditor key={id} id={id} initialForm={form} />;
}
