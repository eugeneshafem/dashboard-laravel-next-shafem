// Empty pages of the shop, their addresses and new rows of the page editor.
import { SETTINGS } from '@/config/settings';
import type { Advantage, PageButton, PageForm, Question, Slide } from '@/types/pages';
import { byLanguage, seo } from './productForm';

export const PAGE_WORDS = ['сторінку', 'сторінки', 'сторінок'] as const;

/** The home page: it cannot be switched off or deleted. */
export const HOME_ID = 'home';

/** https://example.com/ua/kontakty/ */
export const pageAddress = (slug: string) => `${SETTINGS.shopUrl}/ua/${slug && `${slug}/`}`;

const newId = () => `new-${Date.now()}`;
export const newButton = (): PageButton => ({
  id: newId(),
  text: byLanguage(''),
  url: byLanguage(''),
  isNewTab: false,
});
export const newSlide = (): Slide => ({ id: newId(), title: byLanguage(''), text: byLanguage(''), buttons: [] });
export const newAdvantage = (): Advantage => ({ id: newId(), title: byLanguage(''), text: byLanguage('') });
export const newQuestion = (): Question => ({ id: newId(), question: byLanguage(''), answer: byLanguage('') });

export const emptyPage = (): PageForm => ({
  id: '',
  name: byLanguage(''),
  slug: '',
  template: 'page',
  text: byLanguage(''),
  buttons: [],
  slides: [],
  advantages: { title: byLanguage(''), items: [] },
  products: { title: byLanguage(''), ids: [], buttons: [] },
  about: { title: byLanguage(''), text: byLanguage(''), photos: [], video: '', buttons: [] },
  faq: { title: byLanguage(''), items: [] },
  seoTitle: byLanguage(seo(['h1', 'site'])),
  seoDescription: byLanguage(seo(['description'])),
  seoText: byLanguage(''),
  isActive: false,
  isDraft: false,
});
