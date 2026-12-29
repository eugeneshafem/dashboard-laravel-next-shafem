// STUB: reads the files from data/. BACKEND: replace the bodies with requests to the Laravel API.
import { CUSTOMER_GROUP_RECORDS, CUSTOMER_ORDERS, CUSTOMERS } from '@/data/customers';
import type { Customer, CustomerOrder, GroupRecord } from '@/types/customers';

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

export async function getCustomerGroups(): Promise<GroupRecord[]> {
  return CUSTOMER_GROUP_RECORDS.map((group) => ({
    ...group,
    customers: CUSTOMERS.filter((customer) => customer.group === group.id).length,
  }));
}

export async function getCustomerGroup(id: string): Promise<GroupRecord | undefined> {
  return (await getCustomerGroups()).find((group) => group.id === id);
}
