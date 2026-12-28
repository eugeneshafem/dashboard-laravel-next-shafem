import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CategoryEditor } from '@/components/sections/categories/CategoryEditor';
import { getCategories, getCategoryCounts, getCategoryForm } from '@/lib/api/catalog';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await getCategoryForm((await params).id))?.name.uk ?? 'Категорія' };
}

export default async function CategoryPage({ params }: Props) {
  const { id } = await params;
  const [form, categories, counts] = await Promise.all([getCategoryForm(id), getCategories(), getCategoryCounts()]);
  if (!form) notFound();
  return <CategoryEditor key={id} id={id} initialForm={form} categories={categories} productCount={counts[id]} />;
}
