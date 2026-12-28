// Fills the product page: from a saved product, for a new one and for a copy.
import type { Language } from '@/types/language';
import type { SeoValue } from '@/components/ui/SeoTagField';
import type { CatalogProduct, Price } from '@/types/catalog';
import type { ByLanguage, ProductForm } from '@/types/product-form';
import { formatNumber } from './format';

export const byLanguage = <Value>(value: Value): ByLanguage<Value> => ({ uk: value, ru: value, en: value });

const LETTERS: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'h', ґ: 'g', д: 'd', е: 'e', є: 'ie', ж: 'zh', з: 'z', и: 'y', і: 'i', ї: 'i', й: 'i',
  к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch',
  ш: 'sh', щ: 'shch', ь: '', ю: 'iu', я: 'ia', '×': 'x', '’': '', "'": '',
}; // prettier-ignore

/** «Душові кабіни» → dushovi-kabiny */
export const toSlug = (name: string) =>
  [...name.toLowerCase()]
    .map((letter) => LETTERS[letter] ?? letter)
    .join('')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** «18900» → «18 900», keeps the sign of a price change: «+1 050». */
export function formatTyped(text: string) {
  const sign = /^[+-]/.exec(text)?.[0] ?? '';
  const digits = text.replace(/\D/g, '').slice(0, 9);
  return digits ? `${sign}${formatNumber(Number(digits))}` : sign;
}

export const seo = (tags: string[], text = ''): SeoValue => ({ tags, text });

export function emptyProductForm(): ProductForm {
  return {
    name: byLanguage(''),
    code: '',
    slug: '',
    prices: { retail: { value: '', sale: '' }, wholesale: { value: '', sale: '' } },
    isInStock: true,
    stock: '',
    shortText: byLanguage(''),
    fullText: byLanguage(''),
    attributes: [],
    options: [],
    related: [],
    seoTitle: byLanguage(seo(['h1', 'site'])),
    seoDescription: byLanguage(seo(['description'])),
    isActive: false,
    isDraft: false,
    photos: [],
    video: '',
    categories: [],
    stores: [],
  };
}

const toPrice = ({ value, sale }: Price) => ({ value: String(value), sale: sale ? String(sale.price) : '' });

export function toProductForm(product: CatalogProduct, details: Partial<ProductForm> = {}): ProductForm {
  const { name, prices } = product;
  const sale = prices.retail.sale ?? prices.wholesale.sale;
  return {
    ...emptyProductForm(),
    name: { ...byLanguage(''), ...name },
    code: product.code,
    brand: product.brand,
    slug: toSlug(name.uk),
    prices: { retail: toPrice(prices.retail), wholesale: toPrice(prices.wholesale) },
    saleFrom: sale?.from,
    saleTo: sale?.to,
    isInStock: product.stock > 0,
    stock: String(product.stock),
    seoTitle: { ...byLanguage(seo(['h1', 'site'])), uk: seo(['h1', 'site'], 'купити в Україні') },
    isActive: product.isActive,
    isDraft: product.isDraft,
    photos: product.photo ? [product.photo] : [],
    categories: product.categories,
    ...details,
  };
}

/** The copy gets the first free number: «копія 1», «AQ-3007-1». */
export function copyNames(name: string, code: string, usedCodes: string[]) {
  let number = 1;
  while (usedCodes.includes(`${code}-${number}`)) number += 1;
  return { name: `${name}, копія ${number}`, code: `${code}-${number}`, number };
}

type Texts = Partial<Record<Language, string>>;

/** Languages of a record: every text that is written in Ukrainian has to be written in the language too. */
export const translatedLanguages = (name: Texts, ...texts: Texts[]) =>
  (['uk', 'ru', 'en'] as const).filter(
    (language) => name[language]?.trim() && texts.every((text) => text[language] || !text.uk),
  );
