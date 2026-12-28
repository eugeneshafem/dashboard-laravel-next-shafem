import type { Metadata } from 'next';
import { BrandEditor } from '@/components/sections/brands/BrandEditor';
import { getBrandCopy } from '@/lib/api/catalog';
import { emptyBrand } from '@/lib/catalogRecord';

export const metadata: Metadata = { title: 'Новий бренд' };

type Props = { searchParams: Promise<{ copy?: string | string[] }> };

/** An empty form, or a copy: /products/brands/new?copy=… */
export default async function NewBrandPage({ searchParams }: Props) {
  const { copy } = await searchParams;
  const copied = typeof copy === 'string' ? await getBrandCopy(copy) : undefined;
  return <BrandEditor key={copied?.id ?? 'new'} initialForm={copied ?? emptyBrand()} isCopy={Boolean(copied)} />;
}
