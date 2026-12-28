// Catalogue. BACKEND: replace the bodies with requests to the Laravel API, keep the signatures.
import { CATALOG } from '@/data/catalog';
import { CATEGORIES } from '@/data/categories';
import type { CatalogProduct, Category } from '@/types/catalog';

export async function getCatalog(): Promise<CatalogProduct[]> {
  return CATALOG;
}

export async function getCatalogProduct(id: string): Promise<CatalogProduct | undefined> {
  return CATALOG.find((product) => product.id === id);
}

export async function getCategories(): Promise<Category[]> {
  return CATEGORIES;
}
