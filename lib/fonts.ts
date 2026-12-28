// Project font via next/font: self-hosted files, no swap flash or layout shift.
import { Montserrat } from 'next/font/google';

export const fontPrimary = Montserrat({
  subsets: ['latin', 'cyrillic', 'cyrillic-ext'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-primary',
  display: 'swap',
});
