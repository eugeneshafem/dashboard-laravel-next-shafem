// STUB: users and roles of the panel until the Laravel API is ready
import type { PanelUser, Role } from '@/types/access';
import type { Author } from '@/types/history';

/** CLIENT: the main administrator. */
const MAIN: Author = { name: 'Shafem admin', gender: 'male' };

/** The word TODAY is replaced with the current date in lib/api/access.ts. */
export const USERS: PanelUser[] = [
  {
    id: '1',
    firstName: 'Shafem',
    lastName: 'admin',
    gender: 'male',
    email: 'contact.shafem@gmail.com',
    phone: '+380 67 000 11 20',
    role: 'admin',
    isMain: true,
    isOn: true,
    lastLogin: 'TODAYT09:12',
    addedBy: MAIN,
    addedAt: '2026-10-01T09:00',
  },
  {
    id: '2',
    firstName: 'Ігор',
    lastName: 'Дяченко',
    gender: 'male',
    email: 'ihor@example.com',
    phone: '+380 67 000 45 12',
    role: 'manager',
    isOn: true,
    lastLogin: 'TODAYT08:47',
    addedBy: MAIN,
    addedAt: '2026-10-05T10:15',
  },
  {
    id: '3',
    firstName: 'Марія',
    lastName: 'Гнатюк',
    gender: 'female',
    email: 'maria@example.com',
    phone: '+380 50 000 78 34',
    role: 'content',
    isOn: true,
    lastLogin: '2026-12-24T17:30',
    addedBy: MAIN,
    addedAt: '2026-10-05T10:40',
  },
  {
    id: '4',
    firstName: 'Павло',
    lastName: 'Литвин',
    gender: 'male',
    email: 'pavlo@example.com',
    phone: '+380 63 000 26 90',
    role: 'manager',
    isOn: false,
    lastLogin: '2026-11-02T11:05',
    addedBy: MAIN,
    addedAt: '2026-10-12T12:20',
  },
];

export const ROLES: Role[] = [
  // The administrator has all the rights, they are not listed: see ADMIN_ROLE in lib/access.ts
  { id: 'admin', name: 'Адміністратор', rights: {} },
  {
    id: 'manager',
    name: 'Менеджер',
    rights: {
      '/orders': 'edit',
      '/orders/ttn-batches': 'edit',
      '/orders/statuses': 'view',
      '/requests': 'edit',
      '/products': 'edit',
      '/products/categories': 'edit',
      '/products/attributes': 'edit',
      '/products/options': 'edit',
      '/products/filters': 'view',
      '/products/brands': 'edit',
      '/products/reviews': 'edit',
      '/products/currency': 'edit',
      '/customers': 'edit',
      '/customers/groups': 'edit',
      '/promo-codes': 'edit',
      '/newsletter': 'view',
      '/statistics': 'edit',
    },
  },
  {
    id: 'content',
    name: 'Контент-менеджер',
    rights: {
      '/products': 'edit',
      '/products/categories': 'edit',
      '/blog': 'edit',
      '/blog/tags': 'edit',
      '/pages': 'edit',
    },
  },
  { id: 'accountant', name: 'Бухгалтер', rights: { '/orders': 'view', '/statistics': 'view' } },
];
