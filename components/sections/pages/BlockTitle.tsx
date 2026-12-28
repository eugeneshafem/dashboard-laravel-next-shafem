import { TextField } from '@/components/ui/Field';
import type { BlockProps } from '@/types/pages';
import type { ByLanguage } from '@/types/product-form';

/** «Заголовок розділу»: the first field of every block of a page. */
export function BlockTitle({ value, onChange, language }: BlockProps<ByLanguage>) {
  return (
    <TextField
      label="Заголовок розділу"
      placeholder="Введіть заголовок"
      value={value[language]}
      onChange={(event) => onChange({ ...value, [language]: event.target.value })}
    />
  );
}
