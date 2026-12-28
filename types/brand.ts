import type { SeoValue } from '@/components/ui/SeoTagField';
import type { Translated } from './catalog';
import type { ByLanguage } from './product-form';

export type Brand = {
  id: string;
  name: Translated;
  slug: string;
  /** Without src the name is drawn instead of the picture. */
  logo?: { src?: string };
  isActive: boolean;
  isDraft: boolean;
};

export type BrandRow = Brand & { products: number };

/** Everything the brand page edits. */
export type BrandForm = Omit<Brand, 'name'> & {
  name: ByLanguage;
  text: ByLanguage;
  seoTitle: ByLanguage<SeoValue>;
  seoDescription: ByLanguage<SeoValue>;
};
