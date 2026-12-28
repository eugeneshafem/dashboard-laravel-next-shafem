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

type StateTest = (record: Pick<CatalogRecord, 'isActive' | 'isDraft'>) => boolean;
export const isOff: StateTest = ({ isActive, isDraft }) => !isActive && !isDraft;
/** Tabs above a list: ?status=on, off or draft. */
export const IN_STATE: Partial<Record<string, StateTest>> = {
  on: ({ isActive }) => isActive,
  off: isOff,
  draft: ({ isDraft }) => Boolean(isDraft),
};

/** «Усі (24)», «Увімкнені (20)», «Вимкнені (3)», «Чернетки (1)» */
export const stateTabs = (records: Pick<CatalogRecord, 'isActive' | 'isDraft'>[], hasDrafts = true) =>
  [
    { value: '', label: 'Усі' },
    { value: 'on', label: 'Увімкнені' },
    { value: 'off', label: 'Вимкнені' },
    { value: 'draft', label: 'Чернетки' },
  ]
    .filter(({ value }) => hasDrafts || value !== 'draft')
    .map(({ value, label }) => {
      const test = IN_STATE[value];
      return { value, label: `${label} (${test ? records.filter(test).length : records.length})` };
    });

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
