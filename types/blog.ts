import type { SeoValue } from '@/components/ui/SeoTagField';
import type { IsoDate } from '@/lib/dates';
import type { Translated } from './catalog';
import type { Moment } from './orders';
import type { ByLanguage } from './product-form';

/** Tag of the articles. */
export type PostTag = { id: string; name: Translated; isActive: boolean; isDraft: boolean };

/** Everything the tag page edits. */
export type TagForm = Omit<PostTag, 'name'> & {
  name: ByLanguage;
  slug: string;
  seoTitle: ByLanguage<SeoValue>;
  seoDescription: ByLanguage<SeoValue>;
};

export type Author = { name: string; gender: 'female' | 'male' };

/** Article in the list. */
export type Post = {
  id: string;
  name: Translated;
  photo?: string;
  /** Ids of the tags. */
  tags: string[];
  author: string;
  /** A future day: the article is scheduled. */
  publishedAt: IsoDate;
  isActive: boolean;
  isDraft: boolean;
};

export type PostHistory = { addedBy: Author; addedAt: Moment; changedBy: Author; changedAt: Moment };

/** Everything the article page edits. */
export type PostForm = Omit<Post, 'name'> & {
  name: ByLanguage;
  slug: string;
  shortText: ByLanguage;
  text: ByLanguage;
  seoTitle: ByLanguage<SeoValue>;
  seoDescription: ByLanguage<SeoValue>;
  /** Empty until the article is saved. */
  history?: PostHistory;
};
