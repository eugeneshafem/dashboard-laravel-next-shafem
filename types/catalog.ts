import type { Language } from './language';
import type { Moment } from './orders';

/** Text in three languages. Ukrainian is always filled in. */
export type Translated = { uk: string } & Partial<Record<Language, string>>;

export type Category = {
  id: string;
  /** Empty for the top level. */
  parentId?: string;
  name: Translated;
  photo?: string;
  isActive: boolean;
  isDraft: boolean;
};

/** Special price. Without a date it has no beginning or no end. */
export type Sale = { price: number; from?: string; to?: string };
export type PriceGroup = 'retail' | 'wholesale';
export type Price = { value: number; sale?: Sale };

export type CatalogProduct = {
  id: string;
  code: string;
  name: Translated;
  photo?: string;
  stock: number;
  /** First one is the main category. */
  categories: string[];
  brand: string;
  prices: Record<PriceGroup, Price>;
  isActive: boolean;
  isDraft: boolean;
  updatedAt: Moment;
};
