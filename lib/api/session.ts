// Data for the shared layout. BACKEND: replace the bodies with requests to the Laravel API, keep the signatures.
import type { CounterKey } from '@/config/menu';
import { COUNTERS } from '@/data/counters';
import { USER } from '@/data/user';
import type { User } from '@/types/user';

export async function getCurrentUser(): Promise<User> {
  return USER;
}

export async function getMenuCounters(): Promise<Record<CounterKey, number>> {
  return COUNTERS;
}
