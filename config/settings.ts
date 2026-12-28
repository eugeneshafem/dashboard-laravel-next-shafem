// Project settings: address, timings, breakpoints, limits. Components only read them.
export const SETTINGS = {
  siteUrl: 'https://dashboard-laravel-next-shafem.vercel.app',
  /** Shop that shows the products. STUB: the address from the design. */
  shopUrl: 'https://example.com',
  siteName: 'E-commerce',
  version: 'v 2.0',
  breakpointLg: 1000, // = lg in tailwind.config.ts
  breakpointNavWide: 1460, // = nav-wide in tailwind.config.ts
  navStorageKey: 'nav-width',
  toastDuration: 4000,
  searchDelay: 300,
  pageSizes: [10, 25, 50, 100, 250],
} as const;
