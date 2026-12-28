// Orders and products. BACKEND: replace the bodies with requests to the Laravel API, keep the signatures.
import { CUSTOMER_ORDERS, CUSTOMERS } from '@/data/customers';
import { BRANCHES, CITIES, DELIVERY_METHODS, PAYMENT_METHODS } from '@/data/delivery';
import { ORDERS } from '@/data/orders';
import { PRODUCTS } from '@/data/products';
import { fullName } from '@/lib/customerOptions';
import type { Order, Product } from '@/types/orders';

export async function getOrders(): Promise<Order[]> {
  return ORDERS;
}

export async function getOrder(id: string): Promise<Order | undefined> {
  return ORDERS.find((order) => order.id === id) ?? pastOrder(id);
}

/** STUB: an old order from a customer page, it is not in data/orders.ts. BACKEND: delete, the API knows all the orders. */
function pastOrder(id: string): Order | undefined {
  const customer = CUSTOMERS.find((item) => CUSTOMER_ORDERS[item.id].some((order) => order.id === id));
  const order = customer && CUSTOMER_ORDERS[customer.id].find((item) => item.id === id);
  if (!order) return undefined;
  const { total } = order;
  const [product] = Object.values(PRODUCTS).sort((a, b) => Math.abs(a.price - total) - Math.abs(b.price - total));
  const createdAt = `${order.date}T12:10`;
  const address = customer.branch || customer.address;
  return {
    id,
    createdAt,
    buyer: {
      name: fullName(customer),
      phone: customer.phone,
      email: customer.email,
      orders: customer.orders,
      total: customer.total,
    },
    delivery: {
      method: DELIVERY_METHODS[customer.address ? 1 : 0],
      city: customer.city,
      point: address,
      address,
      addressLabel: customer.address ? 'Адреса' : 'Відділення',
    },
    ttn: { number: `204500000${id}`, state: 'received' },
    payment: { state: order.payment, method: PAYMENT_METHODS[0], paidAt: createdAt },
    status: order.status,
    items: [{ ...product, price: total, count: 1 }],
    total,
    parcel: { weight: '24', places: '1', size: '120 × 60 × 20', value: total },
    comments: [],
    history: [{ id: 'h1', title: 'Замовлення створено на сайті', at: createdAt }],
    source: 'Google',
    device: 'Мобільний',
  };
}

/** Products for the «Додати товар» window. */
export async function getProducts(): Promise<Product[]> {
  const { siphon, tray, mixer, system, door, cabin90, cabin120 } = PRODUCTS;
  return [siphon, tray, mixer, system, door, cabin90, cabin120];
}

export type DeliveryOptions = { methods: string[]; cities: string[]; branches: string[]; payments: string[] };

export async function getDeliveryOptions(): Promise<DeliveryOptions> {
  return { methods: DELIVERY_METHODS, cities: CITIES, branches: BRANCHES, payments: PAYMENT_METHODS };
}
