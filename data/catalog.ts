// STUB: catalogue until the Laravel API is ready. The first ten products are from the design.
import { PRODUCTS } from '@/data/products';
import type { CatalogProduct, Translated } from '@/types/catalog';

const on = { isActive: true, isDraft: false, updatedAt: '2026-12-26T14:20' };
const { cabin90, tray, mixer, cabin120, door, system, siphon } = PRODUCTS;

const BASE: CatalogProduct[] = [
  {
    id: 'AQ-1042',
    code: 'AQ-1042',
    name: {
      uk: cabin90.name,
      ru: 'Душевая кабина 90×90 см, матовое стекло',
      en: 'Shower cabin 90×90 cm, frosted glass',
    },
    photo: cabin90.photo,
    stock: 12,
    categories: ['cabins', 'square'],
    brand: 'AquaLine',
    prices: {
      retail: { value: 18900, sale: { price: 17010, from: '2026-12-20', to: '2026-12-31' } },
      wholesale: { value: 16100 },
    },
    ...on,
  },
  {
    id: 'AQ-3007',
    code: 'AQ-3007',
    name: { uk: tray.name, ru: 'Поддон акриловый 90×90 см' },
    photo: tray.photo,
    stock: 34,
    categories: ['trays'],
    brand: 'Nordbad',
    prices: { retail: { value: 4200 }, wholesale: { value: 3600 } },
    ...on,
  },
  {
    id: 'AQ-4040',
    code: 'AQ-4040',
    name: { uk: mixer.name, ru: 'Смеситель для душа, хром', en: 'Shower mixer, chrome' },
    photo: mixer.photo,
    stock: 58,
    categories: ['mixers'],
    brand: 'Stelmax',
    prices: { retail: { value: 2150 }, wholesale: { value: 1850 } },
    ...on,
  },
  {
    id: 'AQ-1088',
    code: 'AQ-1088',
    name: { uk: cabin120.name },
    photo: cabin120.photo,
    stock: 7,
    categories: ['cabins', 'rectangular'],
    brand: 'AquaLine',
    prices: { retail: { value: 24600 }, wholesale: { value: 20900 } },
    ...on,
  },
  {
    id: 'AQ-2015',
    code: 'AQ-2015',
    name: { uk: door.name, ru: 'Душевые двери раздвижные 100 см', en: 'Sliding shower doors 100 cm' },
    photo: door.photo,
    stock: 15,
    categories: ['doors', 'sliding'],
    brand: 'Glassero',
    prices: {
      retail: { value: 9800, sale: { price: 8820, from: '2026-12-20', to: '2027-01-05' } },
      wholesale: { value: 8400, sale: { price: 7900, from: '2026-12-20', to: '2027-01-05' } },
    },
    ...on,
  },
  {
    id: 'AQ-4031',
    code: 'AQ-4031',
    name: { uk: system.name, ru: 'Душевая система с верхним душем' },
    photo: system.photo,
    stock: 21,
    categories: ['systems'],
    brand: 'Stelmax',
    prices: { retail: { value: 6350 }, wholesale: { value: 5400 } },
    ...on,
  },
  {
    id: 'AQ-5012',
    code: 'AQ-5012',
    name: { uk: siphon.name, ru: 'Сифон для поддона, 90 мм', en: 'Tray siphon, 90 mm' },
    stock: 120,
    categories: ['accessories'],
    brand: 'Dushera',
    prices: { retail: { value: 480 }, wholesale: { value: 400 } },
    ...on,
  },
  {
    id: 'AQ-1050',
    code: 'AQ-1050',
    name: {
      uk: 'Душова кабіна 100×100 см, матове скло',
      ru: 'Душевая кабина 100×100 см, матовое стекло',
      en: 'Shower cabin 100×100 cm, frosted glass',
    },
    photo: cabin90.photo,
    stock: 4,
    categories: ['cabins', 'square'],
    brand: 'AquaLine',
    prices: {
      retail: { value: 21000 },
      wholesale: { value: 17900, sale: { price: 17000, from: '2027-01-02' } },
    },
    ...on,
  },
  {
    id: 'AQ-3012',
    code: 'AQ-3012',
    name: { uk: 'Піддон низький 120×80 см', ru: 'Поддон низкий 120×80 см', en: 'Low shower tray 120×80 cm' },
    photo: tray.photo,
    stock: 0,
    categories: ['trays'],
    brand: 'Nordbad',
    prices: { retail: { value: 5460 }, wholesale: { value: 4650 } },
    ...on,
    isActive: false,
  },
  {
    id: 'AQ-4102',
    code: 'AQ-4102',
    name: { uk: 'Тримач для ручного душу' },
    stock: 46,
    categories: ['accessories'],
    brand: 'Dushera',
    prices: { retail: { value: 630 }, wholesale: { value: 540 } },
    ...on,
    isActive: false,
    isDraft: true,
  },
];

type Series = {
  count: number;
  categories: string[];
  brand: string | ((size: number) => string);
  price: number;
  photo?: string;
  name: (size: number) => Translated;
};

// The design shows «189 products» but only ten of them. The rest is made so that the numbers in the category filter and in the list of brands match it.
const SERIES: Series[] = [
  {
    count: 20,
    categories: ['cabins', 'square'],
    brand: 'AquaLine',
    price: 15200,
    photo: cabin90.photo,
    name: (n) => ({
      uk: `Душова кабіна ${70 + n}×${70 + n} см`,
      ru: `Душевая кабина ${70 + n}×${70 + n} см`,
      en: `Shower cabin ${70 + n}×${70 + n} cm`,
    }),
  },
  {
    count: 17,
    categories: ['cabins', 'rectangular'],
    brand: 'AquaLine',
    price: 19400,
    photo: cabin120.photo,
    name: (n) => ({ uk: `Душова кабіна ${100 + n}×80 см`, ru: `Душевая кабина ${100 + n}×80 см` }),
  },
  {
    count: 14,
    categories: ['cabins', 'round'],
    brand: 'AquaLine',
    price: 17300,
    photo: cabin90.photo,
    name: (n) => ({ uk: `Душова кабіна півкругла ${80 + n} см`, ru: `Душевая кабина полукруглая ${80 + n} см` }),
  },
  {
    count: 10,
    categories: ['cabins'],
    brand: 'Glassero',
    price: 22100,
    photo: cabin120.photo,
    name: (n) => ({ uk: `Душова кабіна кутова ${90 + n} см` }),
  },
  {
    count: 27,
    categories: ['doors', 'sliding'],
    brand: (n) => (n <= 8 ? 'AquaLine' : 'Glassero'),
    price: 7600,
    photo: door.photo,
    name: (n) => ({ uk: `Душові двері ${90 + n} см`, ru: `Душевые двери ${90 + n} см` }),
  },
  {
    count: 29,
    categories: ['trays'],
    brand: 'Nordbad',
    price: 3900,
    photo: tray.photo,
    name: (n) => ({
      uk: `Піддон акриловий ${80 + n}×80 см`,
      ru: `Поддон акриловый ${80 + n}×80 см`,
      en: `Acrylic tray ${80 + n}×80 cm`,
    }),
  },
  {
    count: 25,
    categories: ['mixers'],
    brand: 'Stelmax',
    price: 1900,
    photo: mixer.photo,
    name: (n) => ({ uk: `Змішувач для душу, модель ${n}`, ru: `Смеситель для душа, модель ${n}` }),
  },
  {
    count: 20,
    categories: ['systems'],
    brand: (n) => (n === 1 ? 'Stelmax' : n <= 11 ? 'Nordbad' : n <= 18 ? 'Glassero' : 'Dushera'),
    price: 5200,
    photo: system.photo,
    name: (n) => ({ uk: `Душова система, модель ${n}`, ru: `Душевая система, модель ${n}` }),
  },
  {
    count: 17,
    categories: ['accessories'],
    brand: 'Dushera',
    price: 320,
    name: (n) => ({
      uk: `Полиця для душу ${20 + n} см`,
      ru: `Полка для душа ${20 + n} см`,
      en: `Shower shelf ${20 + n} cm`,
    }),
  },
];

const REST = SERIES.flatMap(({ count, name, price, brand, ...series }, group) =>
  Array.from({ length: count }, (_, index): CatalogProduct => {
    const code = `AQ-${6000 + group * 100 + index + 1}`;
    const retail = price + index * Math.round(price / 200) * 10;
    return {
      ...series,
      id: code,
      code,
      name: name(index + 1),
      brand: typeof brand === 'string' ? brand : brand(index + 1),
      stock: index % 9 === 8 ? 0 : 3 + ((index * 7) % 40),
      prices: { retail: { value: retail }, wholesale: { value: Math.round((retail * 0.86) / 10) * 10 } },
      ...on,
      isActive: index % 11 !== 10,
      updatedAt: `2026-12-${String(25 - (index % 20)).padStart(2, '0')}T11:05`,
    };
  }),
);

export const CATALOG: CatalogProduct[] = [...BASE, ...REST];
