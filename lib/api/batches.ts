// TTN batches. BACKEND: replace the bodies with requests to the Laravel API, keep the signatures.
import { BATCHES } from '@/data/batches';
import type { Batch } from '@/types/batches';

export async function getBatches(): Promise<Batch[]> {
  return BATCHES;
}

export async function getBatch(id: string): Promise<Batch | undefined> {
  return BATCHES.find((batch) => batch.id === id);
}
