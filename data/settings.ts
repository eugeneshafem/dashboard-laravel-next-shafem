// STUB: shop settings until the Laravel API is ready. The keys are examples, there are no real ones here.
import { SETTINGS } from '@/config/settings';
import { byLanguage } from '@/lib/productForm';
import type { SettingsForm } from '@/types/settings';

const text = (uk: string, ru: string, en = '') => ({ uk, ru, en });
const SECRET = 'example-key-000000000000';
const shop = (path: string) => `${SETTINGS.shopUrl}/ua/${path}`;

export const SHOP_SETTINGS: SettingsForm = {
  siteName: SETTINGS.siteName,
  logo: {},
  phones: [
    { id: '1', value: '+380 44 000 12 34' },
    { id: '2', value: '+380 67 000 12 34' },
  ],
  emails: [{ id: '1', value: 'contact.shafem@gmail.com' }],
  socials: [
    { id: '1', network: 'instagram', url: 'https://instagram.com/example' },
    { id: '2', network: 'facebook', url: 'https://facebook.com/example' },
    { id: '3', network: 'telegram', url: 'https://t.me/example' },
    { id: '4', network: 'viber', url: 'https://viber.com/example' },
    { id: '5', network: 'tiktok', url: 'https://tiktok.com/@example' },
    { id: '6', network: 'youtube', url: 'https://youtube.com/@example' },
  ],
  hours: [
    { id: '1', days: text('Пн–Пт', 'Пн–Пт'), time: byLanguage('09:00–18:00') },
    { id: '2', days: text('Сб', 'Сб'), time: byLanguage('10:00–15:00') },
    { id: '3', days: text('Нд', 'Вс'), time: text('Вихідний', 'Выходной') },
  ],
  offices: [
    {
      id: '1',
      name: text('Київ, шоурум', 'Киев, шоурум'),
      address: text('м. Київ, вул. Прикладна, 12', 'г. Киев, ул. Прикладная, 12'),
      phone: '+380 44 000 12 34',
      email: 'kyiv@example.com',
      isActive: true,
    },
    {
      id: '2',
      name: text('Львів, магазин', 'Львов, магазин'),
      address: text('м. Львів, вул. Зразкова, 5', 'г. Львов, ул. Образцовая, 5'),
      phone: '+380 32 000 12 34',
      email: 'lviv@example.com',
      isActive: true,
    },
    {
      id: '3',
      name: text('Одеса, пункт видачі', 'Одесса, пункт выдачи'),
      address: text('м. Одеса, вул. Тестова, 21', 'г. Одесса, ул. Тестовая, 21'),
      phone: '+380 48 000 12 34',
      email: 'odesa@example.com',
      isActive: false,
    },
  ],
  services: [
    {
      id: 'novaposhta',
      name: 'Нова пошта',
      cabinet: 'Нової пошти',
      isOn: true,
      fields: [{ key: 'key', label: 'API-ключ', value: SECRET, isSecret: true }],
    },
    {
      id: 'monobank',
      name: 'monobank',
      cabinet: 'monobank',
      isOn: true,
      fields: [
        { key: 'token', label: 'Токен еквайрингу', value: SECRET, isSecret: true },
        { key: 'store', label: 'Покупка частинами: Store ID', value: 'example-store', isHalf: true },
        { key: 'secret', label: 'Покупка частинами: секретний ключ', value: SECRET, isSecret: true, isHalf: true },
      ],
    },
    {
      id: 'maps',
      name: 'Google Maps',
      cabinet: 'Google',
      isOn: true,
      fields: [{ key: 'key', label: 'API-ключ', value: SECRET, isSecret: true }],
    },
    {
      id: 'liqpay',
      name: 'ПриватБанк, LiqPay',
      cabinet: 'LiqPay',
      isOn: true,
      fields: [
        { key: 'public', label: 'Публічний ключ', value: 'i00000000000' },
        { key: 'private', label: 'Приватний ключ', value: SECRET, isSecret: true },
      ],
    },
    {
      id: 'google',
      name: 'Вхід через Google',
      cabinet: 'Google',
      isOn: true,
      fields: [
        { key: 'id', label: 'Client ID', value: '000000-example.apps.googleusercontent.com' },
        { key: 'secret', label: 'Client Secret', value: SECRET, isSecret: true },
      ],
    },
    {
      id: 'turbosms',
      name: 'TurboSMS',
      cabinet: 'TurboSMS',
      isOn: false,
      fields: [
        { key: 'token', label: 'Токен HTTP API', value: '', placeholder: 'Вставте токен', isSecret: true },
        { key: 'sender', label: 'Ім’я відправника', value: '', placeholder: 'Наприклад, Example' },
      ],
    },
  ],
  seo: [
    {
      id: 'products',
      name: 'Товари',
      title: text('{h1} купити в Україні {site}', '{h1} купить в Украине {site}', '{h1} {site}'),
      description: byLanguage('{short}'),
      hasShortText: true,
    },
    {
      id: 'categories',
      name: 'Категорії',
      title: text('{h1} ціни та фото {site}', '{h1} цены и фото {site}', '{h1} {site}'),
      description: text('{h1} з доставкою по всій Україні', '{h1} с доставкой по всей Украине', '{h1}'),
    },
    {
      id: 'brands',
      name: 'Бренди',
      title: text('{h1} офіційні товари {site}', '{h1} официальные товары {site}', '{h1} {site}'),
      description: text('{h1} у наявності та під замовлення', '{h1} в наличии и под заказ', '{h1}'),
    },
    {
      id: 'posts',
      name: 'Статті блогу',
      title: byLanguage('{h1} {site}'),
      description: byLanguage('{short}'),
      hasShortText: true,
    },
    {
      id: 'tags',
      name: 'Теги блогу',
      title: text('{h1} статті та поради {site}', '{h1} статьи и советы {site}', '{h1} {site}'),
      description: text('{h1} корисні статті магазину', '{h1} полезные статьи магазина', '{h1}'),
    },
    {
      id: 'pages',
      name: 'Сторінки',
      title: byLanguage('{h1} {site}'),
      description: byLanguage('{h1} {site}'),
    },
  ],
  // The rates are examples
  currencies: [
    { id: '1', code: 'UAH', rate: '1', isDefault: true },
    { id: '2', code: 'USD', rate: '41,5', isDefault: false },
    { id: '3', code: 'EUR', rate: '48,9', isDefault: false },
  ],
  redirects: [
    { id: '1', from: shop('kabina-90x90'), to: shop('dushova-kabina-90x90/') },
    { id: '2', from: shop('dostavka'), to: shop('dostavka-ta-oplata/') },
    { id: '3', from: shop('katalog/kabiny'), to: shop('dushovi-kabiny/') },
    { id: '4', from: shop('aktsiyi-2025'), to: shop('') },
    { id: '5', from: shop('o-kompanii'), to: shop('pro-kompaniyu/') },
    { id: '6', from: shop('blog/steklo-6-8'), to: shop('blog/sklo-6-chy-8-mm/') },
  ],
};
