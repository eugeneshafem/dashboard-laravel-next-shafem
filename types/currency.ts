export type CurrencyCode = 'UAH' | 'USD' | 'EUR' | 'PLN';

export type CurrencyRow = {
  id: string;
  /** Empty until it is chosen in a new row. */
  code?: CurrencyCode;
  /** Price of one unit in the default currency, as typed: «41,5». The default one has 1. */
  rate: string;
  isDefault: boolean;
};
