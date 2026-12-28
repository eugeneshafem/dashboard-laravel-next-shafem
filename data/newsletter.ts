// STUB: subscribers until the Laravel API is ready. The first twelve are from the design.
import type { Subscriber } from '@/types/newsletter';

const BASE: [email: string, subscribedAt: string][] = [
  ['iryna@example.com', '2026-12-26T18:42'],
  ['andriy@example.com', '2026-12-26T16:05'],
  ['maksym@example.com', '2026-12-25T19:50'],
  ['natalia@example.com', '2026-12-24T12:36'],
  ['tetiana@example.com', '2026-12-23T17:18'],
  ['serhii@example.com', '2026-12-22T10:44'],
  ['yulia@example.com', '2026-12-21T15:31'],
  ['viktor@example.com', '2026-12-20T09:58'],
  ['oleh@example.com', '2026-12-19T20:12'],
  ['maryna@example.com', '2026-12-18T11:27'],
  ['olena@example.com', '2026-12-17T14:09'],
  ['pavlo@example.com', '2026-12-16T08:55'],
];

// The design shows «1284 subscribers, 38 of them from 08.12 to 24.12». The rest is made so that the numbers match.
const TOTAL = 1284;
const MINUTE = 60 * 1000;
const LAST = Date.parse('2026-12-16T08:55Z');
const REST = Array.from({ length: TOTAL - BASE.length }, (_, index): [string, string] => [
  `reader${TOTAL - BASE.length - index}@example.com`,
  new Date(LAST - (index + 1) * 405 * MINUTE).toISOString().slice(0, 16),
]);

export const SUBSCRIBERS: Subscriber[] = [...BASE, ...REST].map(([email, subscribedAt], index) => ({
  id: String(TOTAL - index),
  email,
  subscribedAt,
}));
