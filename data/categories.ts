// STUB: categories until the Laravel API is ready.
import type { Category } from '@/types/catalog';

const on = { isActive: true, isDraft: false };

export const CATEGORIES: Category[] = [
  { id: 'cabins', name: { uk: 'Душові кабіни', ru: 'Душевые кабины', en: 'Shower cabins' }, ...on },
  { id: 'square', parentId: 'cabins', name: { uk: 'Квадратні', ru: 'Квадратные', en: 'Square' }, ...on },
  { id: 'square-90', parentId: 'square', name: { uk: '90 × 90 см', ru: '90 × 90 см' }, ...on },
  {
    id: 'square-100',
    parentId: 'square',
    name: { uk: '100 × 100 см', ru: '100 × 100 см' },
    isActive: false,
    isDraft: true,
  },
  { id: 'rectangular', parentId: 'cabins', name: { uk: 'Прямокутні', ru: 'Прямоугольные', en: 'Rectangular' }, ...on },
  { id: 'round', parentId: 'cabins', name: { uk: 'Півкруглі', ru: 'Полукруглые', en: 'Quadrant' }, ...on },
  { id: 'doors', name: { uk: 'Душові двері', ru: 'Душевые двери', en: 'Shower doors' }, ...on },
  { id: 'sliding', parentId: 'doors', name: { uk: 'Розсувні', ru: 'Раздвижные' }, ...on },
  { id: 'hinged', parentId: 'doors', name: { uk: 'Розпашні' }, isActive: false, isDraft: false },
  { id: 'trays', name: { uk: 'Піддони', ru: 'Поддоны', en: 'Shower trays' }, ...on },
  { id: 'shower', name: { uk: 'Змішувачі та душ', ru: 'Смесители и душ', en: 'Mixers and showers' }, ...on },
  { id: 'mixers', parentId: 'shower', name: { uk: 'Змішувачі', ru: 'Смесители', en: 'Mixers' }, ...on },
  { id: 'systems', parentId: 'shower', name: { uk: 'Душові системи', ru: 'Душевые системы' }, ...on },
  { id: 'accessories', name: { uk: 'Аксесуари', ru: 'Аксессуары', en: 'Accessories' }, ...on },
];
