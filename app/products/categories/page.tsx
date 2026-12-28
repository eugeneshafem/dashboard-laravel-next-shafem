import { CategoriesBoard } from '@/components/sections/categories/CategoriesBoard';
import { getCategories, getCategoryCounts } from '@/lib/api/catalog';
import { menuMetadata } from '@/lib/menu';

export const metadata = menuMetadata('/products/categories');

export default async function CategoriesPage() {
  const [categories, counts] = await Promise.all([getCategories(), getCategoryCounts()]);
  return <CategoriesBoard initialCategories={categories} counts={counts} />;
}
