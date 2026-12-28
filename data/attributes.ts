// STUB: attributes and options until the Laravel API is ready.
import type { Attribute, AttributeValue, ProductOption } from '@/types/attributes';

const values = (...names: string[]): AttributeValue[] =>
  names.map((name, index) => ({ id: String(index + 1), name: { uk: name, ru: name, en: name } }));

const on = { isActive: true, places: ['product', 'card', 'filters'] as Attribute['places'] };

const PROFILE_COLORS: AttributeValue[] = [
  { id: '1', name: { uk: 'Хром', ru: 'Хром', en: 'Chrome' }, color: '#C9CCCF' },
  { id: '2', name: { uk: 'Чорний', ru: 'Чёрный', en: 'Black' }, color: '#1C1C1C' },
  { id: '3', name: { uk: 'Золото', ru: 'Золото' }, color: '#C9A04A' },
];

export const ATTRIBUTES: Attribute[] = [
  {
    id: 'size',
    name: { uk: 'Розмір', ru: 'Размер', en: 'Size' },
    type: 'list',
    values: values('80 × 80 см', '90 × 90 см', '100 × 100 см', '120 × 80 см', '120 × 100 см'),
    ...on,
  },
  {
    id: 'height',
    name: { uk: 'Висота', ru: 'Высота', en: 'Height' },
    type: 'number',
    values: values('185 см', '195 см', '200 см'),
    ...on,
  },
  {
    id: 'entrance',
    name: { uk: 'Ширина входу', ru: 'Ширина входа', en: 'Entrance width' },
    type: 'number',
    values: values('45 см', '55 см'),
    ...on,
  },
  {
    id: 'glass-thickness',
    name: { uk: 'Товщина скла', ru: 'Толщина стекла', en: 'Glass thickness' },
    type: 'list',
    values: values('4 мм', '5 мм', '6 мм', '8 мм'),
    ...on,
  },
  {
    id: 'glass-type',
    name: { uk: 'Тип скла', ru: 'Тип стекла', en: 'Glass type' },
    type: 'list',
    values: values('Матове', 'Прозоре', 'Графіт'),
    ...on,
  },
  {
    id: 'profile-color',
    name: { uk: 'Колір профілю', ru: 'Цвет профиля' },
    type: 'multi',
    values: PROFILE_COLORS,
    ...on,
  },
  {
    id: 'material',
    name: { uk: 'Матеріал', ru: 'Материал', en: 'Material' },
    type: 'list',
    values: values('Алюміній', 'Акрил', 'Латунь'),
    ...on,
  },
  {
    id: 'shape',
    name: { uk: 'Форма', ru: 'Форма', en: 'Shape' },
    type: 'list',
    values: values('Квадратна', 'Прямокутна', 'Півкругла'),
    ...on,
  },
  {
    id: 'warranty',
    name: { uk: 'Гарантія', ru: 'Гарантия', en: 'Warranty' },
    type: 'text',
    values: values('12 місяців', '24 місяці'),
    ...on,
  },
  {
    id: 'light',
    name: { uk: 'З підсвіткою', ru: 'С подсветкой', en: 'With light' },
    type: 'bool',
    values: values('Так', 'Ні'),
    ...on,
    isActive: false,
  },
];

export const OPTIONS: ProductOption[] = [
  {
    id: 'profile-color',
    name: { uk: 'Колір профілю', ru: 'Цвет профиля' },
    view: 'colors',
    values: PROFILE_COLORS,
    defaultValue: '1',
    isActive: true,
  },
  {
    id: 'glass',
    name: { uk: 'Скло', ru: 'Стекло', en: 'Glass' },
    view: 'buttons',
    values: values('Матове', 'Прозоре', 'Графіт'),
    defaultValue: '1',
    isActive: true,
  },
  {
    id: 'tray-size',
    name: { uk: 'Розмір піддона', ru: 'Размер поддона', en: 'Tray size' },
    view: 'select',
    values: values('80 × 80', '90 × 90', '100 × 100'),
    isActive: true,
  },
  {
    id: 'side',
    name: { uk: 'Сторона відкривання', ru: 'Сторона открывания', en: 'Opening side' },
    view: 'buttons',
    values: values('Ліва', 'Права'),
    isActive: true,
  },
  {
    id: 'installation',
    name: { uk: 'Монтаж', ru: 'Монтаж', en: 'Installation' },
    view: 'select',
    values: values('Без монтажу', 'З монтажем'),
    isActive: false,
  },
];
