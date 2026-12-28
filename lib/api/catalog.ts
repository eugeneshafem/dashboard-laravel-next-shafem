// Catalogue. BACKEND: replace the bodies with requests to the Laravel API, keep the signatures.
import { ATTRIBUTES, OPTIONS } from '@/data/attributes';
import { CATALOG } from '@/data/catalog';
import { CATEGORIES, CATEGORY_DETAILS } from '@/data/categories';
import { PRODUCT_DETAILS, STORES } from '@/data/product-form';
import { branchIds } from '@/lib/categoryTree';
import { byLanguage, copyNames, seo, toProductForm, toSlug } from '@/lib/productForm';
import type { CatalogProduct, Category } from '@/types/catalog';
import type { CategoryForm } from '@/types/category-form';
import type { ProductForm } from '@/types/product-form';

export async function getCatalog(): Promise<CatalogProduct[]> {
  return CATALOG;
}

export async function getCatalogProduct(id: string): Promise<CatalogProduct | undefined> {
  return CATALOG.find((product) => product.id === id);
}

export async function getCategories(): Promise<Category[]> {
  return CATEGORIES;
}

/** Lists for the fields of the product page. */
export async function getProductSources() {
  return {
    categories: CATEGORIES,
    attributes: ATTRIBUTES,
    options: OPTIONS,
    brands: [...new Set(CATALOG.map(({ brand }) => brand))],
    stores: STORES,
    products: CATALOG.map(({ id, name, photo }) => ({ id, name: name.uk, photo })),
  };
}

export async function getProductForm(id: string): Promise<ProductForm | undefined> {
  const product = CATALOG.find((item) => item.id === id);
  return product && toProductForm(product, PRODUCT_DETAILS[id]);
}

/** Copy of a product with a free code. */
export async function getProductCopy(id: string): Promise<ProductForm | undefined> {
  const form = await getProductForm(id);
  if (!form) return undefined;
  const copy = copyNames(
    form.name.uk,
    form.code,
    CATALOG.map(({ code }) => code),
  );
  return { ...form, name: { ...form.name, uk: copy.name }, code: copy.code, slug: `${form.slug}-${copy.number}` };
}

/** Number of products in every category, its subcategories included. */
export async function getCategoryCounts(): Promise<Record<string, number>> {
  return Object.fromEntries(
    CATEGORIES.map(({ id }) => {
      const branch = branchIds(CATEGORIES, id);
      return [id, CATALOG.filter(({ categories }) => categories.some((item) => branch.includes(item))).length];
    }),
  );
}

export async function getCategoryForm(id: string): Promise<CategoryForm | undefined> {
  const category = CATEGORIES.find((item) => item.id === id);
  if (!category) return undefined;
  const { name, parentId, photo, isActive, isDraft } = category;
  return {
    name: { ...byLanguage(''), ...name },
    slug: toSlug(name.uk),
    text: byLanguage(''),
    seoTitle: { ...byLanguage(seo(['h1', 'site'])), uk: seo(['h1', 'site'], 'купити в Україні') },
    seoDescription: byLanguage(seo(['description'])),
    parentId,
    photo,
    isActive,
    isDraft,
    ...CATEGORY_DETAILS[id],
  };
}
