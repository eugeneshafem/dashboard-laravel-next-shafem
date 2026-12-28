'use client';

import { useState } from 'react';
import { BottomBar } from '@/components/ui/BottomBar';
import { Button } from '@/components/ui/Button';
import { PageHead } from '@/components/ui/PageHead';
import { StickyBar } from '@/components/ui/StickyBar';
import { LanguageTabs, UrlTabs } from '@/components/ui/Tabs';
import { useToast } from '@/components/ui/Toasts';
import { TEXT } from '@/config/texts';
import { useUrlState } from '@/hooks/useUrlState';
import { pageCrumbs } from '@/lib/menu';
import {
  checkSettings,
  cleanSettings,
  settingsLanguages,
  type SettingsErrors,
  type SettingsTab,
} from '@/lib/settingsForm';
import type { Language } from '@/types/language';
import type { SettingsForm } from '@/types/settings';
import { ContactsTab } from './ContactsTab';
import { IntegrationsTab } from './IntegrationsTab';
import { OfficesTab } from './OfficesTab';
import { RedirectsTab } from './RedirectsTab';
import { SeoTab } from './SeoTab';

export type SettingsTabProps = {
  form: SettingsForm;
  /** The last saved version. */
  saved: SettingsForm;
  change: (values: Partial<SettingsForm>) => void;
  language: Language;
  errors: SettingsErrors;
};

/** The opened tab is in the address: /settings?tab=seo */
const TABS: { value: SettingsTab; label: string }[] = [
  { value: 'contacts', label: 'Контактна інформація' },
  { value: 'offices', label: 'Офіси' },
  { value: 'integrations', label: 'Інтеграції' },
  { value: 'seo', label: 'SEO' },
  { value: 'redirects', label: 'Редиректи' },
  { value: 'other', label: 'Інше' },
];
/** Tabs with texts in three languages. */
const TRANSLATED: SettingsTab[] = ['contacts', 'offices', 'seo'];
const TITLE = 'Загальні налаштування';

export function SettingsEditor({ initialForm }: { initialForm: SettingsForm }) {
  const showToast = useToast();
  const { params, update } = useUrlState();
  const [form, setForm] = useState(initialForm);
  const [saved, setSaved] = useState(initialForm);
  const [language, setLanguage] = useState<Language>('uk');
  const [errors, setErrors] = useState<SettingsErrors>({});
  const tab = TABS.find(({ value }) => value === params.get('tab'))?.value ?? 'contacts';

  function change(values: Partial<SettingsForm>) {
    const next = { ...form, ...values };
    setForm(next);
    // An error goes away when its field is corrected, new ones appear only on saving
    const left = Object.assign({}, ...Object.values(checkSettings(next)));
    setErrors((prev) => Object.fromEntries(Object.entries(prev).filter(([key]) => left[key])));
  }

  /** STUB: nothing is stored yet. BACKEND: send all tabs at once. */
  function save() {
    const next = cleanSettings(form);
    const found = checkSettings(next);
    setForm(next);
    setErrors(Object.assign({}, ...Object.values(found)));
    const wrong = TABS.map(({ value }) => value).filter((value) => Object.keys(found[value] ?? {}).length);
    if (!wrong.length) {
      setSaved(next);
      showToast('Налаштування збережено');
      return;
    }
    // The tab with the error opens, in the language that is checked
    setLanguage('uk');
    update({ tab: wrong.includes(tab) ? tab : wrong[0], q: null });
    showToast('Перевірте поля з помилками', { tone: 'error' });
  }

  const languages = TRANSLATED.includes(tab) && (
    <LanguageTabs value={language} onChange={setLanguage} translated={settingsLanguages(form)} />
  );
  const saveButton = <Button onClick={save}>{TEXT.save}</Button>;
  const actions = (
    <>
      {languages}
      {saveButton}
    </>
  );
  const tabProps = { form, saved, change, language, errors };

  return (
    <>
      <StickyBar title={TITLE} actions={actions}>
        <PageHead isTight crumbs={pageCrumbs('/settings')} title={TITLE} actions={actions} />
      </StickyBar>
      {languages && <div className="lg:hidden">{languages}</div>}
      <UrlTabs isLarge param="tab" tabs={TABS} label="Розділи налаштувань" />
      {tab === 'contacts' && <ContactsTab {...tabProps} />}
      {tab === 'offices' && <OfficesTab {...tabProps} />}
      {tab === 'integrations' && <IntegrationsTab {...tabProps} />}
      {tab === 'seo' && <SeoTab {...tabProps} />}
      {tab === 'redirects' && <RedirectsTab {...tabProps} />}
      {tab === 'other' && <p className="py-20 text-center text-14 text-ink-secondary">Тут поки порожньо</p>}
      <BottomBar>
        <div className="flex grow [&>*]:flex-1">{saveButton}</div>
      </BottomBar>
    </>
  );
}
