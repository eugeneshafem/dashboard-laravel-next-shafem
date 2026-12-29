import type { MetadataRoute } from 'next';
import { SETTINGS } from '@/config/settings';

export const dynamic = 'force-static';

/** A route, not app/manifest.ts: that file can only be one for the whole site, and the English version has its own. */
export function GET() {
  const manifest: MetadataRoute.Manifest = {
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
  return Response.json(manifest, { headers: { 'Content-Type': 'application/manifest+json' } });
}
