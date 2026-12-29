// Tabs of «Загальні налаштування». The opened tab is in the address: /settings?tab=seo
export type SettingsTab = 'contacts' | 'offices' | 'seo' | 'currency' | 'integrations' | 'redirects' | 'other';

export const SETTINGS_TABS: { value: SettingsTab; label: string }[] = [
  { value: 'contacts', label: 'Контактна інформація' },
  { value: 'offices', label: 'Офіси' },
  // CLIENT: «SEO» stands before «Інтеграції»
  { value: 'seo', label: 'SEO' },
  // CLIENT: not in the design
  { value: 'currency', label: 'Валюта' },
  { value: 'integrations', label: 'Інтеграції' },
  { value: 'redirects', label: 'Редиректи' },
  { value: 'other', label: 'Інше' },
];
