import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Header } from '@/components/layout/Header';
import { MobileHeader } from '@/components/layout/MobileHeader';
import { NAV_SCRIPT } from '@/components/layout/navState';
import { Sidebar } from '@/components/layout/Sidebar';
import { ToastProvider } from '@/components/ui/Toasts';
import { SETTINGS } from '@/config/settings';
import { getDollarRate } from '@/lib/api/currencies';
import { getCurrentUser, getMenuCounters } from '@/lib/api/session';
import { fontPrimary } from '@/lib/fonts';
import '@/app/globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(SETTINGS.siteUrl),
  title: { default: SETTINGS.siteName, template: `%s — ${SETTINGS.siteName}` },
  manifest: '/manifest.webmanifest',
  // Admin panel: closed from search engines.
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  formatDetection: { telephone: false, date: false, address: false, email: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // CLIENT: no zoom on phones, so the page does not jump when a field is tapped
  maximumScale: 1,
  userScalable: false,
  themeColor: '#060606',
};

export default async function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const [user, counters, dollarRate] = await Promise.all([getCurrentUser(), getMenuCounters(), getDollarRate()]);
  return (
    <html lang="uk" className={fontPrimary.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: NAV_SCRIPT }} />
      </head>
      <body className="font-primary">
        <ToastProvider>
          <MobileHeader user={user} counters={counters} dollarRate={dollarRate} />
          <div className="global-wrapper flex min-h-dvh max-lg:min-h-0">
            <Sidebar counters={counters} />
            <div className="flex min-w-0 grow flex-col">
              <Header user={user} dollarRate={dollarRate} />
              <main className="main flex grow flex-col gap-[18px] p-6 lg:has-[.page-head--tight]:gap-5 max-lg:gap-3.5 max-lg:px-4 max-lg:pb-7 max-lg:pt-5">
                {children}
              </main>
            </div>
          </div>
        </ToastProvider>
      </body>
    </html>
  );
}
