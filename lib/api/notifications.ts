// Recipients of messages. BACKEND: replace the bodies with requests to the Laravel API, keep the signatures.
import { ORDER_RECIPIENTS } from '@/data/notifications';
import type { Recipients } from '@/types/notifications';

export async function getOrderRecipients(): Promise<Recipients> {
  return ORDER_RECIPIENTS;
}
