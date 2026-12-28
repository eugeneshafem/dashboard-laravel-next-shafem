// STUB: reads the files from data/. BACKEND: replace the bodies with requests to the Laravel API.
import { CUSTOMER_ORDERS, CUSTOMERS } from '@/data/customers';
import type { Customer, CustomerOrder } from '@/types/customers';

export async function getCustomers(): Promise<Customer[]> {
  return CUSTOMERS;
}

export async function getCustomer(id: string): Promise<Customer | undefined> {
  return CUSTOMERS.find((customer) => customer.id === id);
}

/** All the orders of a customer, the newest first. */
export async function getCustomerOrders(id: string): Promise<CustomerOrder[]> {
  return CUSTOMER_ORDERS[id] ?? [];
}
