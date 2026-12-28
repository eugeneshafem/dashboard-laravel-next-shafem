// Orders and products. BACKEND: replace the bodies with requests to the Laravel API, keep the signatures.
import { BRANCHES, CITIES, DELIVERY_METHODS, PAYMENT_METHODS } from '@/data/delivery';
import { ORDERS } from '@/data/orders';
import { PRODUCTS } from '@/data/products';
import type { Order, Product } from '@/types/orders';

export async function getOrders(): Promise<Order[]> {
  return ORDERS;
}

export async function getOrder(id: string): Promise<Order | undefined> {
  return ORDERS.find((order) => order.id === id);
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
