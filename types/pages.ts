import type { SeoValue } from '@/components/ui/SeoTagField';
import type { Translated } from './catalog';
import type { RecordHistory } from './history';
import type { Moment } from './orders';
import type { ByLanguage } from './product-form';

/** Page of the shop in the list. */
export type ShopPage = {
  id: string;
  name: Translated;
  /** Empty for the home page. */
  slug: string;
  /** home: with the banner, advantages, products and the text about the company. */
  template: 'home' | 'page';
  isActive: boolean;
  isDraft: boolean;
  changedAt: Moment;
  changedBy: string;
};

/** Button with a link on a page. */
export type PageButton = { id: string; text: ByLanguage; url: ByLanguage; isNewTab: boolean };
export type Slide = { id: string; photo?: string; title: ByLanguage; text: ByLanguage; buttons: PageButton[] };
export type Advantage = { id: string; icon?: string; title: ByLanguage; text: ByLanguage };
export type Question = { id: string; question: ByLanguage; answer: ByLanguage };

export type AboutSection = {
  title: ByLanguage;
  text: ByLanguage;
  photos: string[];
  video: string;
  buttons: PageButton[];
};

/** Everything the page editor changes. */
export type PageForm = Omit<ShopPage, 'name' | 'changedAt' | 'changedBy'> & {
  name: ByLanguage;
  text: ByLanguage;
  buttons: PageButton[];
  slides: Slide[];
  advantages: { title: ByLanguage; items: Advantage[] };
  /** Ids of the chosen products. */
  products: { title: ByLanguage; ids: string[]; buttons: PageButton[] };
  about: AboutSection;
  faq: { title: ByLanguage; items: Question[] };
  seoTitle: ByLanguage<SeoValue>;
  seoDescription: ByLanguage<SeoValue>;
  seoText: ByLanguage;
  /** Empty until the page is saved. */
  history?: RecordHistory;
};

/** Props of every block of the page editor. */
export type BlockProps<Value> = { value: Value; onChange: (value: Value) => void; language: keyof ByLanguage };
