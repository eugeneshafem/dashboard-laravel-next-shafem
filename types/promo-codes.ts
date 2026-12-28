import type { IsoDate } from '@/lib/dates';
import type { CustomerGroup } from './customers';

export type PromoCode = {
  id: string;
  /** The code itself: WINTER10. */
  name: string;
  description: string;
  discount: { type: 'percent' | 'sum'; value: number };
  /** Without a date the code has no beginning or no end. */
  from?: IsoDate;
  to?: IsoDate;
  /** Limits: 0 means that there is none. */
  minSum: number;
  limit: number;
  perCustomer: number;
  groups: CustomerGroup[];
  isActive: boolean;
  usage: {
    count: number;
    /** Sum of the discounts and of the orders with the code. */
    discounts: number;
    orders: number;
    lastAt?: IsoDate;
  };
};
