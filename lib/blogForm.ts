// Empty pages of the blog and the words of the articles.
import type { PostForm, TagForm } from '@/types/blog';
import type { IsoDate } from './dates';
import { byLanguage, seo } from './productForm';

export const POST_WORDS = ['статтю', 'статті', 'статей'] as const;

/** «Він є у 6 статтях. Статті залишаться на сайті.» */
export function removeTagText(posts: number) {
  if (!posts) return 'Статті залишаться на сайті.';
  const isOne = posts % 10 === 1 && posts % 100 !== 11;
  return `Він є у ${posts} ${isOne ? 'статті' : 'статтях'}. Статті залишаться на сайті.`;
}

export const emptyPost = (author: string, publishedAt: IsoDate): PostForm => ({
  id: '',
  name: byLanguage(''),
  slug: '',
  tags: [],
  author,
  publishedAt,
  shortText: byLanguage(''),
  text: byLanguage(''),
  seoTitle: { ...byLanguage(seo(['h1', 'site'])), uk: seo(['h1', 'site'], 'поради магазину') },
  seoDescription: byLanguage(seo(['description'])),
  isActive: false,
  isDraft: false,
});

export const emptyTag = (): TagForm => ({
  id: '',
  name: byLanguage(''),
  slug: '',
  seoTitle: byLanguage(seo(['h1', 'site'])),
  seoDescription: byLanguage(seo(['h1'])),
  isActive: true,
  isDraft: false,
});
