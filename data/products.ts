// STUB: products for the orders until the Laravel API is ready.
import type { Product } from '@/types/orders';

export const PRODUCTS = {
  cabin90: {
    id: 'AQ-1042',
    name: 'Душова кабіна 90×90 см, матове скло',
    code: 'AQ-1042',
    price: 18900,
    photo: '/images/products/shower-cabin-90.webp',
  },
  tray: {
    id: 'AQ-3007',
    name: 'Піддон акриловий 90×90 см',
    code: 'AQ-3007',
    price: 4200,
    photo: '/images/products/shower-tray-90.webp',
  },
  mixer: {
    id: 'AQ-4040',
    name: 'Змішувач для душу, хром',
    code: 'AQ-4040',
    price: 2150,
    photo: '/images/products/shower-mixer.webp',
  },
  siphon: { id: 'AQ-5012', name: 'Сифон для піддона, 90 мм', code: 'AQ-5012', price: 480 },
  door: {
    id: 'AQ-2015',
    name: 'Душові двері розсувні 100 см',
    code: 'AQ-2015',
    price: 9800,
    photo: '/images/products/shower-door-100.webp',
  },
  cabin120: {
    id: 'AQ-1088',
    name: 'Душова кабіна 120×80 см, прозоре скло',
    code: 'AQ-1088',
    price: 24600,
    photo: '/images/products/shower-cabin-120.webp',
  },
  system: {
    id: 'AQ-4031',
    name: 'Душова система з верхнім душем',
    code: 'AQ-4031',
    price: 6350,
    photo: '/images/products/shower-system.webp',
  },
} satisfies Record<string, Product>;
