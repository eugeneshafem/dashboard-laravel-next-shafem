// STUB: reads the file from data/. BACKEND: replace the body with a request to the Laravel API.
import { EXCHANGE } from '@/data/exchange';
import type { ExchangeRecord } from '@/types/exchange';

export async function getExchangeJournal(): Promise<ExchangeRecord[]> {
  return EXCHANGE;
}
