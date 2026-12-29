// Code checks: Next.js rules (Core Web Vitals) + TypeScript.
import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      'no-console': ['error', { allow: ['error'] }], // no console.log in delivered code
      'no-debugger': 'error',
    },
  },
  {
    // Node tooling scripts and configs: CommonJS and console output are fine.
    files: ['scripts/**', 'i18n/**', '*.config.js'],
    rules: { '@typescript-eslint/no-require-imports': 'off', 'no-console': 'off' },
  },
  globalIgnores([
    '.next/**',
    'node_modules/**',
    'deploy/**',
    'next-env.d.ts',
    'test-results/**',
    'en/**',
    'app/(en)/**',
  ]),
]);
