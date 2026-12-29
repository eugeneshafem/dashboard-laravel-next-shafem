// Side menu: groups, items and their addresses. Pages, breadcrumbs and the menu all read this list.
import type { IconName } from '@/components/icons/paths';

export type CounterKey = 'orders' | 'requests';

export type SubItem = {
  title: string;
  href: string;
  /** Page heading when it differs from the menu title. */
  heading?: string;
};

export type MenuItem = SubItem & {
  icon: IconName;
  counter?: CounterKey;
  children?: SubItem[];
  /** The nested list is closed until it is pressed, even in the current section. */
  isFolded?: boolean;
};

export type MenuGroup = { title: string; items: MenuItem[] };

export const MENU: MenuGroup[] = [
  {
    title: 'Магазин',
    items: [
      {
        title: 'Замовлення',
        href: '/orders',
        icon: 'cart',
        counter: 'orders',
        // CLIENT: active on the first page, but closed
        isFolded: true,
        children: [
          { title: 'Усі замовлення', href: '/orders', heading: 'Замовлення' },
          { title: 'Пакети ТТН', href: '/orders/ttn-batches' },
          { title: 'Статуси', href: '/orders/statuses' },
          { title: 'Сповіщення про замовлення', href: '/orders/notifications' },
        ],
      },
      {
        title: 'Заявки з форм',
        href: '/requests',
        icon: 'inbox',
        counter: 'requests',
        children: [
          { title: 'Усі заявки', href: '/requests', heading: 'Заявки з форм' },
          { title: 'Сповіщення про заявки', href: '/requests/notifications' },
        ],
      },
      {
        title: 'Товари',
        href: '/products',
        icon: 'box',
        children: [
          { title: 'Усі товари', href: '/products', heading: 'Товари' },
          { title: 'Категорії', href: '/products/categories' },
          { title: 'Характеристики', href: '/products/attributes' },
          { title: 'Опції', href: '/products/options' },
          { title: 'Фільтри', href: '/products/filters' },
          { title: 'Бренди', href: '/products/brands' },
          { title: 'Відгуки', href: '/products/reviews' },
          // CLIENT: not in the design
          { title: 'Валюта', href: '/products/currency' },
          { title: 'Імпорт / Експорт', href: '/products/import-export' },
        ],
      },
      {
        title: 'Покупці',
        href: '/customers',
        icon: 'users',
        // CLIENT: the groups are not in the design
        children: [
          { title: 'Усі покупці', href: '/customers', heading: 'Покупці' },
          { title: 'Групи покупців', href: '/customers/groups' },
        ],
      },
    ],
  },
  {
    title: 'Маркетинг',
    items: [
      { title: 'Промокоди', href: '/promo-codes', icon: 'ticket' },
      { title: 'Розсилка', href: '/newsletter', icon: 'mail' },
    ],
  },
  {
    title: 'Контент',
    items: [
      {
        title: 'Блог',
        href: '/blog',
        icon: 'blog',
        children: [
          { title: 'Усі статті', href: '/blog', heading: 'Блог' },
          { title: 'Теги', href: '/blog/tags' },
        ],
      },
      { title: 'Сторінки', href: '/pages', icon: 'page' },
    ],
  },
  {
    title: 'Система',
    items: [
      { title: 'Статистика', href: '/statistics', icon: 'stats' },
      { title: 'Загальні налаштування', href: '/settings', icon: 'settings' },
      { title: 'Доступ до адмін-панелі', href: '/access', icon: 'shield' },
    ],
  },
];

/** Lists that are tabs of a page: their records have own addresses, «back» leads to the tab. */
export const TAB_LISTS = [{ title: 'Ролі', path: '/access/roles', href: '/access?tab=roles' }];
