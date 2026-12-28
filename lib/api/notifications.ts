// Recipients of messages. BACKEND: replace the bodies with requests to the Laravel API, keep the signatures.
import { ORDER_RECIPIENTS, REQUEST_RECIPIENTS } from '@/data/notifications';
import type { Recipients } from '@/types/notifications';

export async function getOrderRecipients(): Promise<Recipients> {
  return ORDER_RECIPIENTS;
}

export async function getRequestRecipients(): Promise<Recipients> {
  return REQUEST_RECIPIENTS;
}
