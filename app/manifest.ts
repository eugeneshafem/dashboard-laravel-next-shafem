import type { MetadataRoute } from 'next';
import { SETTINGS } from '@/config/settings';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SETTINGS.siteName}, адмін-панель`,
    short_name: SETTINGS.siteName,
    start_url: '/orders',
    display: 'standalone',
    background_color: '#F9FAFC',
    theme_color: '#060606',
    icons: [
      { src: '/favicons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/favicons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
