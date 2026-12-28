import type { Language } from './language';

export type StatusKind = 'order' | 'payment' | 'ttn';

export type Status = {
  id: string;
  kind: StatusKind;
  /** Value stored in an order. */
  code: string;
  name: Record<Language, string>;
  background: string;
  color: string;
  /** Dot in the lists. Without it the background is used. */
  dot?: string;
  /** Number of orders that have the status. */
  orders: number;
  /** E-mail to the buyer when an order gets the status. */
  sendsEmail: boolean;
  /** The status is set by the system and cannot be deleted. */
  isLocked: boolean;
};
