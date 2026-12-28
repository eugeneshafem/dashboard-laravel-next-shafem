// Records of the catalogue lists: attributes, options, brands, reviews.
import type { Attribute, ProductOption } from '@/types/attributes';
import type { BrandForm } from '@/types/brand';
import type { Translated } from '@/types/catalog';
import { byLanguage, copyNames, seo } from './productForm';

export type CatalogRecord = { id: string; name: Translated; isActive: boolean; isDraft?: boolean };

/** Copy of a record: «Розмір, копія 1». It is switched off until the manager checks it. */
export function copyRecord<Item extends CatalogRecord>(item: Item, all: CatalogRecord[]) {
  const { name, code, number } = copyNames(
    item.name.uk,
    item.id,
    all.map(({ id }) => id),
  );
  return { number, copy: { ...item, id: code, name: { ...item.name, uk: name }, isActive: false } };
}

export const EMPTY_ATTRIBUTE: Attribute = {
  id: '',
  name: { uk: '' },
  type: 'list',
  values: [],
  isActive: true,
  places: ['product', 'filters'],
};
export const EMPTY_OPTION: ProductOption = { id: '', name: { uk: '' }, view: 'colors', values: [], isActive: true };

export const emptyBrand = (): BrandForm => ({
  id: '',
  name: byLanguage(''),
  slug: '',
  text: byLanguage(''),
  seoTitle: byLanguage(seo(['h1', 'site'])),
  seoDescription: byLanguage(seo(['description'])),
  isActive: true,
  isDraft: false,
});
