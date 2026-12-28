import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageHead } from '@/components/ui/PageHead';
import { getCatalogProduct } from '@/lib/api/catalog';
import { pageCrumbs } from '@/lib/menu';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await getCatalogProduct((await params).id))?.name.uk ?? 'Товар' };
}

// STUB: the form comes next.
export default async function ProductPage({ params }: Props) {
  const product = await getCatalogProduct((await params).id);
  if (!product) notFound();
  return <PageHead crumbs={pageCrumbs('/products', product.name.uk)} title={product.name.uk} />;
}
