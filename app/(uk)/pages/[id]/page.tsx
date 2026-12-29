import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageEditor } from '@/components/sections/pages/PageEditor';
import { getProductSources } from '@/lib/api/catalog';
import { getPageForm } from '@/lib/api/pages';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await getPageForm((await params).id))?.name.uk ?? 'Сторінка' };
}

export default async function ShopPagePage({ params }: Props) {
  const { id } = await params;
  const [form, { products }] = await Promise.all([getPageForm(id), getProductSources()]);
  if (!form) notFound();
  return <PageEditor key={id} id={id} initialForm={form} products={products} />;
}
