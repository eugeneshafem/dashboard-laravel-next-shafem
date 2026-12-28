import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductEditor } from '@/components/sections/products/ProductEditor';
import { getProductForm, getProductSources } from '@/lib/api/catalog';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await getProductForm((await params).id))?.name.uk ?? 'Товар' };
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const form = await getProductForm(id);
  if (!form) notFound();
  return <ProductEditor key={id} id={id} initialForm={form} sources={await getProductSources()} />;
}
