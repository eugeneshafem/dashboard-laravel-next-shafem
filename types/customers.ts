import type { IsoDate } from '@/lib/dates';
import type { PaymentState } from './orders';

/** Retail or wholesale: the group decides which prices the buyer sees. */
export type CustomerGroup = 'retail' | 'wholesale';

export type Customer = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  company: string;
  group: CustomerGroup;
  /** Number of orders and their sum. */
  orders: number;
  total: number;
  registeredAt: IsoDate;
  city: string;
  branch: string;
  address: string;
  comment: string;
};

/** Order in the list on the customer page. */
export type CustomerOrder = {
  id: string;
  date: IsoDate;
  /** Code of the order status. */
  status: string;
  payment: PaymentState;
  total: number;
};
