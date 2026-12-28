// STUB: filters of the shop until the Laravel API is ready.
import type { CatalogFilter } from '@/types/filters';

const base = { source: 'base', isActive: true } as const;
const attribute = { source: 'attribute', isActive: true } as const;

export const FILTERS: CatalogFilter[] = [
  { id: 'price', name: 'Ціна', view: 'range', ...base, categories: [] },
  { id: 'stock', name: 'Наявність', view: 'check', ...base, categories: [] },
  { id: 'brand', name: 'Бренд', view: 'select', ...base, categories: [] },
  { id: 'sale', name: 'Акція', view: 'check', ...base, categories: [] },
  { id: 'size', name: 'Розмір', view: 'buttons', ...attribute, categories: ['cabins', 'trays'] },
  { id: 'shape', name: 'Форма', view: 'select', ...attribute, categories: ['cabins', 'trays'] },
  { id: 'glass-thickness', name: 'Товщина скла', view: 'select', ...attribute, categories: ['cabins', 'doors'] },
  {
    id: 'profile-color',
    name: 'Колір профілю',
    source: 'option',
    view: 'colors',
    categories: ['cabins', 'doors'],
    isActive: true,
  },
  { id: 'warranty', name: 'Гарантія', source: 'attribute', view: 'select', categories: [], isActive: false },
  { id: 'installation', name: 'Монтаж', source: 'option', view: 'check', categories: ['cabins'], isActive: false },
];

/** What the synchronization finds in the attributes and options. */
export const NEW_FILTERS: CatalogFilter[] = [
  {
    id: 'glass-type',
    name: 'Тип скла',
    source: 'attribute',
    view: 'select',
    categories: ['cabins', 'doors'],
    isActive: false,
  },
  { id: 'light', name: 'З підсвіткою', source: 'attribute', view: 'check', categories: ['systems'], isActive: false },
];
