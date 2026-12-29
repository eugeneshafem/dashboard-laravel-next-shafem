import type { ByLanguage } from './product-form';

/** Line of a list with one value: a phone, an e-mail. */
export type ValueRow = { id: string; value: string };
export type SocialRow = { id: string; network: string; url: string };
export type HoursRow = { id: string; days: ByLanguage; time: ByLanguage };

export type Office = {
  id: string;
  name: ByLanguage;
  address: ByLanguage;
  phone: string;
  email: string;
  isActive: boolean;
};

export type ServiceField = {
  key: string;
  label: string;
  value: string;
  placeholder?: string;
  /** Shown as dots. */
  isSecret?: boolean;
  /** Two fields in one line on a computer. */
  isHalf?: boolean;
};

export type Service = {
  id: string;
  name: string;
  /** «Перевірте його в кабінеті LiqPay» */
  cabinet: string;
  isOn: boolean;
  fields: ServiceField[];
};

/** Text with tags in braces: «{h1} купити в Україні {site}» */
export type SeoTemplate = {
  id: string;
  name: string;
  title: ByLanguage;
  description: ByLanguage;
  /** Products and articles have a short description. */
  hasShortText?: boolean;
};

export type Redirect = { id: string; from: string; to: string };

export type CurrencyCode = 'UAH' | 'USD' | 'EUR' | 'PLN';

export type CurrencyRow = {
  id: string;
  /** Empty until it is chosen in a new row. */
  code?: CurrencyCode;
  /** Price of one unit in the default currency, as typed: «41,5». The default one has 1. */
  rate: string;
  isDefault: boolean;
};

/** Everything the settings page changes. */
export type SettingsForm = {
  siteName: string;
  /** Without src the logo of the admin panel is drawn. */
  logo?: { src?: string };
  phones: ValueRow[];
  emails: ValueRow[];
  socials: SocialRow[];
  hours: HoursRow[];
  offices: Office[];
  services: Service[];
  seo: SeoTemplate[];
  currencies: CurrencyRow[];
  redirects: Redirect[];
};
