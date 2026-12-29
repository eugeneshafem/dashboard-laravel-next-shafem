// STUB: page of the product AQ-1042 from the design and the shops, until the Laravel API is ready.
import { PRODUCTS } from '@/data/products';
import type { ProductForm, Store } from '@/types/product-form';

export const STORES: Store[] = [
  { id: 'kyiv', name: 'Київ, шоурум', address: 'м. Київ, вул. Прикладна, 12' },
  { id: 'lviv', name: 'Львів, магазин', address: 'м. Львів, вул. Зразкова, 5' },
];

const { cabin90, cabin120, door } = PRODUCTS;

export const PRODUCT_DETAILS: Record<string, Partial<ProductForm>> = {
  'AQ-1042': {
    shortText: {
      uk: '<p>Душова кабіна з матовим загартованим склом 6 мм. Профіль з анодованого алюмінію, двері на роликах з м’яким ходом.</p>',
      ru: '<p>Душевая кабина с матовым закалённым стеклом 6 мм. Профиль из анодированного алюминия, двери на роликах с мягким ходом.</p>',
      en: '',
    },
    fullText: {
      uk: '<p>Кабіна підходить для невеликих ванних кімнат. Скло з покриттям, яке легко очищується від нальоту. У комплекті: кабіна, піддон, сифон, кріплення.</p><p><br></p><p>Монтаж займає близько трьох годин. Виробник дає гарантію 24 місяці.</p>',
      ru: '<p>Кабина подходит для небольших ванных комнат. Стекло с покрытием, которое легко очищается от налёта.</p>',
      en: '',
    },
    attributes: [
      { id: '1', attributeId: 'size', valueId: '2' },
      { id: '2', attributeId: 'height', valueId: '2' },
      { id: '3', attributeId: 'glass-thickness', valueId: '3' },
      { id: '4', attributeId: 'glass-type', valueId: '1' },
      { id: '5', attributeId: 'shape', valueId: '1' },
      { id: '6', attributeId: 'warranty', valueId: '2' },
    ],
    options: [
      { id: '1', optionId: 'profile-color', valueId: '1', priceChange: '0', stock: '8', isDefault: true },
      { id: '2', optionId: 'profile-color', valueId: '2', priceChange: '+1050', stock: '4', isDefault: false },
      { id: '3', optionId: 'glass', valueId: '1', priceChange: '0', stock: '7', isDefault: true },
      { id: '4', optionId: 'glass', valueId: '2', priceChange: '+500', stock: '5', isDefault: false },
    ],
    related: ['AQ-3007', 'AQ-4040', 'AQ-4031'],
    photo: cabin90.photo,
    photos: [cabin120, door].flatMap(({ photo }) => photo ?? []),
    video: 'https://www.youtube.com/watch?v=example',
    stores: ['kyiv', 'lviv'],
    slug: 'dushova-kabina-90x90',
  },
};
