import type { SeoValue } from '@/components/ui/SeoTagField';
import type { ByLanguage } from './product-form';

/** Everything the category page edits. */
export type CategoryForm = {
  name: ByLanguage;
  slug: string;
  text: ByLanguage;
  seoTitle: ByLanguage<SeoValue>;
  seoDescription: ByLanguage<SeoValue>;
  parentId?: string;
  photo?: string;
  isActive: boolean;
  isDraft: boolean;
};
