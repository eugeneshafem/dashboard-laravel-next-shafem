import { Icon } from '@/components/icons/Icon';
import { Button } from '@/components/ui/Button';
import { TextArea } from '@/components/ui/Field';
import { SearchField } from '@/components/ui/Filters';
import { IconButton } from '@/components/ui/IconButton';
import { TEXT } from '@/config/texts';
import { useUrlState } from '@/hooks/useUrlState';
import { cn } from '@/lib/cn';
import { patchItem } from '@/lib/list';
import { newRedirect, repeatedRedirects } from '@/lib/settingsForm';
import type { SettingsTabProps } from './SettingsEditor';
import { HEAD_ROW, HIDDEN_LABEL, ROW_CARD, WideCard } from './WideCard';

const GRID = 'lg:grid lg:grid-cols-[minmax(0,1fr)_16px_minmax(0,1fr)_38px] lg:gap-3';
const FIELDS = [
  { key: 'from', label: 'Поточне посилання' },
  { key: 'to', label: 'Куди перенаправити' },
] as const;

/** «Редиректи»: old addresses and where they lead. */
export function RedirectsTab({ form, change, errors }: SettingsTabProps) {
  const { params, update } = useUrlState();
  const search = params.get('q') ?? '';
  const { redirects } = form;
  const allErrors = { ...errors, ...repeatedRedirects(redirects) };
  const text = search.toLowerCase();
  // A new row stays on the screen while it is being filled
  const found = redirects.filter(
    ({ from, to }) => !from || !to || from.toLowerCase().includes(text) || to.toLowerCase().includes(text),
  );

  return (
    <WideCard title="Редиректи">
      <SearchField
        value={search}
        onChange={(q) => update({ q })}
        placeholder="Знайти посилання"
        className="w-[300px] lg:!h-10 max-lg:w-full"
      />
      {found.length > 0 ? (
        <>
          <div aria-hidden="true" className={cn(GRID, HEAD_ROW, 'mt-0.5')}>
            <span>Поточне посилання</span>
            <span />
            <span>Куди перенаправити</span>
          </div>
          <ul className="flex flex-col gap-3 max-lg:gap-3.5">
            {found.map((redirect) => {
              const { id } = redirect;
              const [from, to] = FIELDS.map(({ key, label }) => (
                <TextArea
                  key={key}
                  isAuto
                  label={label}
                  placeholder="Вставте посилання, https://"
                  inputMode="url"
                  value={redirect[key]}
                  error={allErrors[`redirect:${id}:${key}`]}
                  // The field grows with a long address, but an address is always one line
                  onChange={(event) =>
                    change({ redirects: patchItem(redirects, id, { [key]: event.target.value.replace(/\s/g, '') }) })
                  }
                  onKeyDown={(event) => event.key === 'Enter' && event.preventDefault()}
                  className={cn(HIDDEN_LABEL, '[&_textarea]:py-3 [&_textarea]:[overflow-wrap:anywhere]')}
                />
              ));
              return (
                <li
                  key={id}
                  className={cn('redirect max-lg:flex max-lg:flex-col max-lg:gap-3 max-lg:p-3.5', GRID, ROW_CARD)}
                >
                  {from}
                  <Icon name="arrowLong" className="mt-3 text-ink-secondary max-lg:hidden" />
                  {to}
                  <IconButton
                    icon="trash"
                    tone="danger"
                    label={`Видалити редирект: ${redirect.from || 'новий'}`}
                    onClick={() => change({ redirects: redirects.filter((other) => other !== redirect) })}
                    className="lg:my-px max-lg:self-end"
                  />
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        redirects.length > 0 && (
          <p className="py-6 text-center text-13 text-ink-secondary max-lg:text-14">{TEXT.emptyTitle}</p>
        )
      )}
      <Button
        variant="secondary"
        icon="plus"
        onClick={() => change({ redirects: [...redirects, newRedirect()] })}
        className="self-start max-lg:self-stretch"
      >
        Додати редирект
      </Button>
    </WideCard>
  );
}
