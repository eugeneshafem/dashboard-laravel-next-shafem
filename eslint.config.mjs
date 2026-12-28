// Code checks: Next.js rules (Core Web Vitals) + TypeScript.
import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      'no-console': ['error', { allow: ['error'] }], // no console.log in delivered code (next-js-code-standards §0)
      'no-debugger': 'error',
    },
  },
  {
    // Node tooling scripts and configs: CommonJS and console output are fine.
    files: ['scripts/**', '*.config.js'],
    rules: { '@typescript-eslint/no-require-imports': 'off', 'no-console': 'off' },
  },
  globalIgnores(['.next/**', 'node_modules/**', 'deploy/**', 'next-env.d.ts', 'test-results/**']),
]);
