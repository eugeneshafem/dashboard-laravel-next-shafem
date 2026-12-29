// New rows, checks and clean-up of the settings page.
import type { SettingsTab } from '@/config/settings-tabs';
import type { CurrencyRow, Office, Redirect, Service, SettingsForm } from '@/types/settings';
import { parseRate } from './currencies';
import { byLanguage, translatedLanguages } from './productForm';
import { isEmail } from './validate';

/** Errors of the fields by «place:id:field», for example «redirect:3:from». */
export type SettingsErrors = Record<string, string>;

export const NETWORKS = [
  { value: 'instagram', label: 'Instagram' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'telegram', label: 'Telegram' },
  { value: 'viber', label: 'Viber' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'youtube', label: 'YouTube' },
];

const newId = () => `new-${Date.now()}`;
export const newValue = () => ({ id: newId(), value: '' });
export const newSocial = (network: string) => ({ id: newId(), network, url: '' });
export const newHours = () => ({ id: newId(), days: byLanguage(''), time: byLanguage('') });
export const newOffice = (): Office => ({
  id: newId(),
  name: byLanguage(''),
  address: byLanguage(''),
  phone: '',
  email: '',
  isActive: true,
});
export const newCurrency = (): CurrencyRow => ({ id: newId(), rate: '', isDefault: false });
export const newRedirect = (): Redirect => ({ id: newId(), from: '', to: '' });

/** Languages where every text of the settings is filled. */
export const settingsLanguages = ({ hours, offices, seo }: SettingsForm) =>
  translatedLanguages(
    byLanguage('–'),
    ...hours.flatMap(({ days, time }) => [days, time]),
    ...offices.flatMap(({ name, address }) => [name, address]),
    ...seo.flatMap(({ title, description }) => [title, description]),
  );

/** Rows that were added and left empty are not saved. */
export function cleanSettings(form: SettingsForm): SettingsForm {
  return {
    ...form,
    siteName: form.siteName.trim(),
    phones: form.phones.filter(({ value }) => value.trim()),
    emails: form.emails.filter(({ value }) => value.trim()),
    socials: form.socials.filter(({ url }) => url.trim()),
    hours: form.hours.filter(({ days, time }) => days.uk.trim() || time.uk.trim()),
    offices: form.offices.filter(({ name, address, phone, email }) =>
      [name.uk, address.uk, phone, email].some((value) => value.trim()),
    ),
    currencies: form.currencies.filter(({ code, rate }) => code || rate),
    redirects: form.redirects.filter(({ from, to }) => from.trim() || to.trim()),
  };
}

const sameLink = (link: string) => link.trim().toLowerCase().replace(/\/+$/, '');

/** The same old address twice: the error stands at the later row and is seen while typing. */
export function repeatedRedirects(redirects: Redirect[]): SettingsErrors {
  const seen = new Set<string>();
  const errors: SettingsErrors = {};
  for (const { id, from } of redirects) {
    const link = sameLink(from);
    if (link && seen.has(link)) errors[`redirect:${id}:from`] = 'Для цього посилання редирект уже є';
    seen.add(link);
  }
  return errors;
}

/** Errors by tab, in the order of the tabs. */
export function checkSettings(form: SettingsForm): Partial<Record<SettingsTab, SettingsErrors>> {
  const contacts: SettingsErrors = {};
  if (!form.siteName) contacts.siteName = 'Вкажіть назву сайту';
  for (const { id, value } of form.emails) if (!isEmail(value)) contacts[`email:${id}`] = 'Перевірте e-mail';

  const offices: SettingsErrors = {};
  for (const { id, name, email } of form.offices) {
    if (!name.uk.trim()) offices[`office:${id}:name`] = 'Вкажіть назву офісу';
    if (email.trim() && !isEmail(email)) offices[`office:${id}:email`] = 'Перевірте e-mail';
  }

  const integrations: SettingsErrors = {};
  for (const service of form.services) Object.assign(integrations, checkService(service));

  const currency: SettingsErrors = {};
  for (const { id, code, rate } of form.currencies) {
    if (!code) currency[`currency:${id}:code`] = 'Виберіть валюту';
    if (!parseRate(rate)) currency[`currency:${id}:rate`] = 'Вкажіть курс';
  }

  const redirects: SettingsErrors = {};
  for (const { id, from, to } of form.redirects) {
    if (!from.trim()) redirects[`redirect:${id}:from`] = 'Вкажіть посилання';
    if (!to.trim()) redirects[`redirect:${id}:to`] = 'Вкажіть посилання';
  }
  return {
    contacts,
    offices,
    currency,
    integrations,
    redirects: { ...redirects, ...repeatedRedirects(form.redirects) },
  };
}

/** STUB: a key shorter than this is «wrong», to show the error. BACKEND: ask the service itself. */
const KEY_LENGTH = 10;

function checkService({ id, isOn, fields, cabinet }: Service) {
  const errors: SettingsErrors = {};
  if (!isOn) return errors;
  for (const { key, value, isSecret } of fields) {
    if (!value.trim()) errors[`service:${id}:${key}`] = 'Заповніть це поле';
    else if (isSecret && value.trim().length < KEY_LENGTH) {
      errors[`service:${id}:${key}`] = `Ключ не підходить. Перевірте його в кабінеті ${cabinet}.`;
    }
  }
  return errors;
}
