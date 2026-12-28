import type { Moment } from './orders';

/** Line of the journal: one import or export of the products. */
export type ExchangeRecord = {
  id: string;
  date: Moment;
  file: string;
  action: 'import' | 'export';
  user: string;
  isSuccess: boolean;
};
