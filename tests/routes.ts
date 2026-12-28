// Список страниц для проверок: все app/**/page.tsx без динамических сегментов ([slug]).
// Динамические страницы добавлять вручную в EXTRA с реальным адресом.
import fs from 'fs';
import path from 'path';

const APP = path.join(__dirname, '..', 'app');
const EXTRA: string[] = [
  '/orders/10481',
  '/orders/10480',
  '/orders/ttn-batches/84',
  '/orders/ttn-batches/85',
  '/orders/statuses?kind=payment',
  '/orders/statuses?kind=ttn',
  '/orders/statuses/2',
  '/requests/247',
  '/requests/250',
  '/products/AQ-1042',
  '/products/categories/cabins',
  '/products/categories/round',
  '/products/attributes/glass-thickness',
  '/products/attributes/height',
  '/products/options/profile-color',
  '/products/options/glass',
  '/products/brands/aqualine',
  '/products/brands/vannero',
  '/products/reviews/208',
  '/products/reviews/207',
  '/products/reviews/new?copy=208',
  '/products/import-export?tab=journal',
  '/customers/221',
  '/customers/28',
  '/customers/246',
  '/orders/10312',
  '/promo-codes/WINTER10',
  '/promo-codes/OPT7',
  '/blog/23',
  '/blog/15',
  '/blog/new?copy=23',
  '/blog/tags/choice',
  '/blog/tags/baths',
  '/statistics?period=30',
  '/settings?tab=offices',
  '/settings?tab=integrations',
  '/settings?tab=seo',
  '/settings?tab=redirects',
  '/settings?tab=other',
  '/access?tab=roles',
  '/access/1',
  '/access/2',
  '/access/roles/manager',
  '/access/roles/admin',
  '/pages/home',
  '/pages/home?tab=banner',
  '/pages/home?tab=advantages',
  '/pages/home?tab=products',
  '/pages/home?tab=about',
  '/pages/home?tab=faq',
  '/pages/home?tab=seo',
  '/pages/delivery',
  '/pages/delivery?tab=faq',
  '/pages/wholesale',
  '/pages/new?copy=home',
];

function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name.startsWith('_') ? [] : walk(p);
    return e.name === 'page.tsx' ? [p] : [];
  });
}

export const ROUTES = [
  ...walk(APP)
    .map((file) =>
      path
        .relative(APP, path.dirname(file))
        .split(path.sep)
        .filter((seg) => seg && !/^\(.*\)$/.test(seg)) // (группы) в адрес не входят
        .join('/'),
    )
    .filter((route) => !route.includes('['))
    .map((route) => `/${route}`),
  ...EXTRA,
];
