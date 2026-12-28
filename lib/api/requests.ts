// Requests from the site forms. BACKEND: replace the bodies with requests to the Laravel API, keep the signatures.
import { REQUESTS } from '@/data/requests';
import type { FormRequest } from '@/types/requests';

export async function getRequests(): Promise<FormRequest[]> {
  return REQUESTS;
}

export async function getRequest(id: string): Promise<FormRequest | undefined> {
  return REQUESTS.find((request) => request.id === id);
}
