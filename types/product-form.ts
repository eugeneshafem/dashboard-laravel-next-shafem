// Everything the product page edits. Numbers are kept as typed text until they are sent.
import type { SeoValue } from '@/components/ui/SeoTagField';
import type { Language } from './language';
import type { PriceGroup } from './catalog';

export type ByLanguage<Value = string> = Record<Language, Value>;

export type AttributeRow = { id: string; attributeId?: string; valueId?: string };
export type OptionRow = {
  id: string;
  optionId?: string;
  valueId?: string;
  priceChange: string;
  stock: string;
  isDefault: boolean;
};

export type ProductForm = {
  name: ByLanguage;
  code: string;
  brand?: string;
  slug: string;
  prices: Record<PriceGroup, { value: string; sale: string }>;
  saleFrom?: string;
  saleTo?: string;
  isInStock: boolean;
  stock: string;
  shortText: ByLanguage;
  fullText: ByLanguage;
  attributes: AttributeRow[];
  options: OptionRow[];
  related: string[];
  seoTitle: ByLanguage<SeoValue>;
  seoDescription: ByLanguage<SeoValue>;
  isActive: boolean;
  isDraft: boolean;
  /** CLIENT: the main photo, separate from the others: it is loaded and deleted by itself. */
  photo?: string;
  /** More photos in the order of the site. */
  photos: string[];
  video: string;
  /** First one is the main category. */
  categories: string[];
  stores: string[];
};

/** Product in the list of related products. */
export type ProductShort = { id: string; name: string; photo?: string };
export type Store = { id: string; name: string; address: string };
