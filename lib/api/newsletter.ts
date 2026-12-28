// STUB: reads the files from data/. BACKEND: replace the body with a request to the Laravel API, better page by page.
import { SUBSCRIBERS } from '@/data/newsletter';
import type { Subscriber } from '@/types/newsletter';

/** From the newest subscriber to the oldest one. */
export async function getSubscribers(): Promise<Subscriber[]> {
  return SUBSCRIBERS;
}
