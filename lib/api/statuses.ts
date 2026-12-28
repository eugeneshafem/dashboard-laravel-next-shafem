// Statuses of orders, payment and TTN. BACKEND: replace the bodies with requests to the Laravel API, keep the signatures.
import { STATUSES } from '@/data/statuses';
import type { Status, StatusKind } from '@/types/statuses';

export async function getStatuses(kind: StatusKind): Promise<Status[]> {
  return STATUSES.filter((status) => status.kind === kind);
}

export async function getStatus(id: string): Promise<Status | undefined> {
  return STATUSES.find((status) => status.id === id);
}

/** ?kind=payment in the address → kind of statuses. */
export const toStatusKind = (value: string | string[] | undefined): StatusKind =>
  value === 'payment' || value === 'ttn' ? value : 'order';
