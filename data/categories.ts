// STUB: categories until the Laravel API is ready.
import { PRODUCTS } from '@/data/products';
import type { CategoryForm } from '@/types/category-form';
import type { Category } from '@/types/catalog';

const on = { isActive: true, isDraft: false };

const { cabin90, cabin120, door, tray, mixer, system } = PRODUCTS;

export const CATEGORIES: Category[] = [
  {
    id: 'cabins',
    photo: cabin90.photo,
    name: { uk: 'Душові кабіни', ru: 'Душевые кабины', en: 'Shower cabins' },
    ...on,
  },
  {
    id: 'square',
    photo: cabin90.photo,
    parentId: 'cabins',
    name: { uk: 'Квадратні', ru: 'Квадратные', en: 'Square' },
    ...on,
  },
  { id: 'square-90', parentId: 'square', name: { uk: '90 × 90 см', ru: '90 × 90 см' }, ...on },
  {
    id: 'square-100',
    parentId: 'square',
    name: { uk: '100 × 100 см', ru: '100 × 100 см' },
    isActive: false,
    isDraft: true,
  },
  {
    id: 'rectangular',
    photo: cabin120.photo,
    parentId: 'cabins',
    name: { uk: 'Прямокутні', ru: 'Прямоугольные', en: 'Rectangular' },
    ...on,
  },
  { id: 'round', parentId: 'cabins', name: { uk: 'Півкруглі', ru: 'Полукруглые', en: 'Quadrant' }, ...on },
  { id: 'doors', photo: door.photo, name: { uk: 'Душові двері', ru: 'Душевые двери', en: 'Shower doors' }, ...on },
  { id: 'sliding', photo: door.photo, parentId: 'doors', name: { uk: 'Розсувні', ru: 'Раздвижные' }, ...on },
  { id: 'hinged', parentId: 'doors', name: { uk: 'Розпашні' }, isActive: false, isDraft: false },
  { id: 'trays', photo: tray.photo, name: { uk: 'Піддони', ru: 'Поддоны', en: 'Shower trays' }, ...on },
  {
    id: 'shower',
    photo: mixer.photo,
    name: { uk: 'Змішувачі та душ', ru: 'Смесители и душ', en: 'Mixers and showers' },
    ...on,
  },
  {
    id: 'mixers',
    photo: mixer.photo,
    parentId: 'shower',
    name: { uk: 'Змішувачі', ru: 'Смесители', en: 'Mixers' },
    ...on,
  },
  {
    id: 'systems',
    photo: system.photo,
    parentId: 'shower',
    name: { uk: 'Душові системи', ru: 'Душевые системы' },
    ...on,
  },
  { id: 'accessories', name: { uk: 'Аксесуари', ru: 'Аксессуары', en: 'Accessories' }, ...on },
];

/** Texts of the category page, only for the category from the design. */
export const CATEGORY_DETAILS: Record<string, Partial<CategoryForm>> = {
  cabins: {
    text: {
      uk: '<p>Душова кабіна економить місце у ванній і захищає кімнату від бризок. У каталозі є моделі розміром від 80 × 80 до 120 × 100 см.</p><p><br></p><p>Як вибрати: виміряйте нішу, перевірте висоту стелі та місце зливу.</p>',
      ru: '<p>Душевая кабина экономит место в ванной и защищает комнату от брызг.</p>',
      en: '<p>A shower cabin saves space in the bathroom and keeps the room dry.</p>',
    },
  },
};
