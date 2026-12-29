'use client';

import { useState } from 'react';
import { BottomBar } from '@/components/ui/BottomBar';
import { Button } from '@/components/ui/Button';
import { PageHead } from '@/components/ui/PageHead';
import { StickyBar } from '@/components/ui/StickyBar';
import { LanguageTabs, UrlTabs } from '@/components/ui/Tabs';
import { useToast } from '@/components/ui/Toasts';
import { SETTINGS_TABS, type SettingsTab } from '@/config/settings-tabs';
import { TEXT } from '@/config/texts';
import { useUrlState } from '@/hooks/useUrlState';
import { pageCrumbs } from '@/lib/menu';
import { checkSettings, cleanSettings, settingsLanguages, type SettingsErrors } from '@/lib/settingsForm';
import type { Language } from '@/types/language';
import type { SettingsForm } from '@/types/settings';
import { ContactsTab } from './ContactsTab';
import { CurrencyTab } from './CurrencyTab';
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
  const tab = SETTINGS_TABS.find(({ value }) => value === params.get('tab'))?.value ?? 'contacts';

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
    const wrong = SETTINGS_TABS.map(({ value }) => value).filter((value) => Object.keys(found[value] ?? {}).length);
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
      <UrlTabs isLarge param="tab" tabs={SETTINGS_TABS} label="Розділи налаштувань" />
      {/* CLIENT: under the tabs on a phone. Above them they pushed the tabs down on some pages */}
      {languages && <div className="lg:hidden">{languages}</div>}
      {tab === 'contacts' && <ContactsTab {...tabProps} />}
      {tab === 'offices' && <OfficesTab {...tabProps} />}
      {tab === 'integrations' && <IntegrationsTab {...tabProps} />}
      {tab === 'seo' && <SeoTab {...tabProps} />}
      {tab === 'currency' && <CurrencyTab {...tabProps} />}
      {tab === 'redirects' && <RedirectsTab {...tabProps} />}
      {tab === 'other' && <p className="py-20 text-center text-14 text-ink-secondary">Тут поки порожньо</p>}
      <BottomBar>
        <div className="flex grow [&>*]:flex-1">{saveButton}</div>
      </BottomBar>
    </>
  );
}
