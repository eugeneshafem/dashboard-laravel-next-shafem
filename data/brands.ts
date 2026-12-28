// STUB: brands until the Laravel API is ready.
import type { Brand, BrandForm } from '@/types/brand';

const on = { logo: {}, isActive: true, isDraft: false };
const all = (name: string) => ({ uk: name, ru: name, en: name });

export const BRANDS: Brand[] = [
  { id: 'aqualine', slug: 'aqualine', name: all('AquaLine'), ...on },
  { id: 'nordbad', slug: 'nordbad', name: { uk: 'Nordbad', ru: 'Nordbad' }, ...on },
  { id: 'glassero', slug: 'glassero', name: all('Glassero'), ...on },
  { id: 'stelmax', slug: 'stelmax', name: all('Stelmax'), ...on },
  { id: 'dushera', slug: 'dushera', name: { uk: 'Dushera' }, ...on },
  { id: 'vannero', slug: 'vannero', name: { uk: 'Vannero' }, ...on, isActive: false, isDraft: true },
];

/** Texts of the brand page from the design. */
export const BRAND_DETAILS: Record<string, Pick<BrandForm, 'text'>> = {
  aqualine: {
    text: {
      uk: '<p>AquaLine виготовляє душові кабіни та двері із загартованого скла. Гарантія на всі моделі 24 місяці.</p>',
      ru: '<p>AquaLine изготавливает душевые кабины и двери из закалённого стекла. Гарантия на все модели 24 месяца.</p>',
      en: '<p>AquaLine makes shower cabins and doors of tempered glass. All models have a 24-month warranty.</p>',
    },
  },
};
