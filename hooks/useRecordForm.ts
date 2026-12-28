'use client';

import { useMemo, useState } from 'react';
import type { Translated } from '@/types/catalog';
import type { Language } from '@/types/language';

/** State of an edit page: the fields, the last saved version, the opened language and the error of the name. */
export function useRecordForm<Form extends { name: Translated }>(initialForm: Form) {
  const [saved, setSaved] = useState(initialForm);
  const [form, setForm] = useState(initialForm);
  const [language, setLanguage] = useState<Language>('uk');
  const [nameError, setNameError] = useState<string>();
  const isDirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(saved), [form, saved]);

  function change(values: Partial<Form>) {
    setForm((prev) => ({ ...prev, ...values }));
    if (values.name) setNameError(undefined);
  }

  /** false: the Ukrainian name is empty. */
  function save(emptyName: string, prepare: (form: Form) => Form = (same) => same) {
    if (!form.name.uk.trim()) {
      setLanguage('uk');
      setNameError(emptyName);
      return false;
    }
    const next = prepare(form);
    setForm(next);
    setSaved(next);
    return true;
  }

  return { form, saved, change, language, setLanguage, nameError, isDirty, save };
}

export type RecordState = Pick<ReturnType<typeof useRecordForm>, 'saved' | 'language' | 'setLanguage' | 'isDirty'>;
