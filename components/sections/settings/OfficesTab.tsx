import { Button } from '@/components/ui/Button';
import { DragHandle } from '@/components/ui/DragHandle';
import { TextField } from '@/components/ui/Field';
import { IconButton } from '@/components/ui/IconButton';
import { Toggle } from '@/components/ui/Toggle';
import { useDragSort } from '@/hooks/useDragSort';
import { cn } from '@/lib/cn';
import { moveTo, patchItem } from '@/lib/list';
import { newOffice } from '@/lib/settingsForm';
import type { Office } from '@/types/settings';
import type { SettingsTabProps } from './SettingsEditor';
import { HEAD_ROW, HIDDEN_LABEL, ROW_CARD, WideCard } from './WideCard';

const GRID =
  'lg:grid lg:grid-cols-[16px_minmax(162px,280fr)_minmax(0,440fr)_minmax(144px,200fr)_minmax(168px,228fr)_minmax(44px,60fr)_38px] lg:gap-2.5 xl:gap-3';
const FIELD = `max-lg:order-4 max-lg:basis-full ${HIDDEN_LABEL}`;

export function OfficesTab({ form, change, language, errors }: SettingsTabProps) {
  const { offices } = form;
  const setOffices = (next: Office[]) => change({ offices: next });
  const sort = useDragSort((id, overId) => setOffices(moveTo(offices, id, overId)));

  return (
    <WideCard title="Офіси">
      {offices.length > 0 && (
        <>
          <div aria-hidden="true" className={cn(GRID, HEAD_ROW)}>
            <span />
            <span>Назва офісу</span>
            <span>Адреса</span>
            <span>Телефон</span>
            <span>E-mail</span>
            <span>Статус</span>
          </div>
          <ul data-sort-list className="flex flex-col gap-3 max-lg:gap-3.5">
            {offices.map((office) => {
              const { id, name, address, phone, email, isActive } = office;
              const title = name[language] || name.uk || 'Новий офіс';
              const patch = (values: Partial<Office>) => setOffices(patchItem(offices, id, values));
              return (
                <li
                  key={id}
                  {...sort.rowProps(id)}
                  className={cn(
                    'office bg-white max-lg:flex max-lg:flex-wrap max-lg:gap-x-2.5 max-lg:gap-y-3 max-lg:p-3.5',
                    GRID,
                    ROW_CARD,
                  )}
                >
                  <DragHandle name={title} {...sort.handleProps(id)} className="h-10 items-center max-lg:w-[18px]" />
                  <h3
                    className={cn(
                      'min-w-0 grow basis-0 self-center text-16 font-semibold leading-[20px] [overflow-wrap:anywhere] lg:hidden max-lg:order-1',
                      !isActive && 'text-ink-secondary',
                    )}
                  >
                    {title}
                  </h3>
                  <TextField
                    label="Назва офісу"
                    placeholder={name.uk || 'Наприклад, Київ, шоурум'}
                    value={name[language]}
                    error={errors[`office:${id}:name`]}
                    onChange={(event) => patch({ name: { ...name, [language]: event.target.value } })}
                    className={FIELD}
                  />
                  <TextField
                    label="Адреса"
                    placeholder={address.uk || 'Місто, вулиця, будинок'}
                    value={address[language]}
                    onChange={(event) => patch({ address: { ...address, [language]: event.target.value } })}
                    className={FIELD}
                  />
                  <TextField
                    type="tel"
                    label="Телефон"
                    placeholder="+380 00 000 00 00"
                    value={phone}
                    onChange={(event) => patch({ phone: event.target.value })}
                    className={FIELD}
                  />
                  <TextField
                    type="email"
                    label="E-mail"
                    placeholder="name@example.com"
                    value={email}
                    error={errors[`office:${id}:email`]}
                    onChange={(event) => patch({ email: event.target.value })}
                    className={FIELD}
                  />
                  <div className="flex h-10 items-center max-lg:order-2">
                    <Toggle
                      ariaLabel={`Показувати на сайті: ${title}`}
                      isOn={isActive}
                      onChange={(isOn) => patch({ isActive: isOn })}
                    />
                  </div>
                  <IconButton
                    icon="trash"
                    tone="danger"
                    label={`Видалити: ${title}`}
                    onClick={() => setOffices(offices.filter((other) => other !== office))}
                    className="lg:my-px max-lg:order-3 max-lg:!size-10"
                  />
                </li>
              );
            })}
          </ul>
        </>
      )}
      <Button
        variant="secondary"
        icon="plus"
        onClick={() => setOffices([...offices, newOffice()])}
        className="self-start max-lg:self-stretch"
      >
        Додати офіс
      </Button>
    </WideCard>
  );
}
