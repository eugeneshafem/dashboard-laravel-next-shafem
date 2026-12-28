// STUB: returns data from data/settings.ts. BACKEND: replace the body with a request to the Laravel API.
// BACKEND: never send the saved secret keys to the browser, only a mark that they are filled.
import { SHOP_SETTINGS } from '@/data/settings';
import type { SettingsForm } from '@/types/settings';

export async function getShopSettings(): Promise<SettingsForm> {
  return SHOP_SETTINGS;
}
