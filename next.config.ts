import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } from 'next/constants';
import { buildEnglish, watchEnglish } from './i18n/build-en.mjs';

const nextConfig: NextConfig = {
  // Do not write AGENTS.md on every start of the dev server.
  agentRules: false,
  experimental: { agentUpgrade: false },
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  async headers() {
    // Admin panel: search engines must not index any response, including files.
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ];
  },
};

/** The English version (/en) is generated before the pages are built. Next.js reads this file in every process: once is enough. */
export default function config(phase: string): NextConfig {
  const isDev = phase === PHASE_DEVELOPMENT_SERVER;
  if ((isDev || phase === PHASE_PRODUCTION_BUILD) && !process.env.ENGLISH_READY) {
    process.env.ENGLISH_READY = '1';
    buildEnglish();
    if (isDev) watchEnglish();
  }
  return nextConfig;
}
