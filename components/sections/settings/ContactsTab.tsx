'use client';

import Image from 'next/image';
import { useState } from 'react';
import { Icon } from '@/components/icons/Icon';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { TextField } from '@/components/ui/Field';
import { FilePicker } from '@/components/ui/FilePicker';
import { PHOTO_TYPES, PhotoField } from '@/components/ui/PhotoField';
import { Select } from '@/components/ui/Select';
import { SheetOptions } from '@/components/ui/SheetList';
import { SortableRows } from '@/components/ui/SortableRows';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { patchItem } from '@/lib/list';
import { NETWORKS, newHours, newSocial, newValue } from '@/lib/settingsForm';
import type { SettingsForm } from '@/types/settings';
import type { SettingsTabProps } from './SettingsEditor';

const networkName = (network: string) => NETWORKS.find(({ value }) => value === network)?.label ?? network;

type LogoFieldProps = { logo: SettingsForm['logo']; onChange: (logo: SettingsForm['logo']) => void };

function LogoField({ logo, onChange }: LogoFieldProps) {
  // BACKEND: upload the file and keep the returned address.
  const upload = (file: File) => onChange({ src: URL.createObjectURL(file) });
  return (
    <div className="flex flex-col gap-2">
      <p className="text-12 font-medium leading-[15px] text-ink-medium max-lg:text-13 max-lg:leading-[16px]">Логотип</p>
      {logo ? (
        <div className="flex gap-3 lg:flex-col lg:gap-2 max-lg:items-center">
          <span className="logo-preview relative flex h-[90px] w-40 shrink-0 items-center justify-center overflow-hidden rounded-8 bg-ink text-white max-lg:h-16 max-lg:w-[88px] max-lg:border max-lg:border-line max-lg:bg-white max-lg:text-ink">
            {logo.src ? (
              <Image src={logo.src} alt="Логотип" fill unoptimized className="object-contain p-2" />
            ) : (
              <>
                <Icon name="logo" size={61} className="max-lg:hidden" />
                <Icon name="logo" className="lg:hidden" />
              </>
            )}
          </span>
          <div className="flex min-w-0 gap-2 max-lg:grow max-lg:gap-3">
            <FilePicker types={PHOTO_TYPES} onPick={([file]) => upload(file)}>
              {(open) => (
                <Button variant="secondary" icon="upload" onClick={open} className="max-lg:grow max-lg:[&_svg]:hidden">
                  Замінити
                </Button>
              )}
            </FilePicker>
            <Button
              variant="danger-outline"
              icon="trash"
              aria-label="Видалити логотип"
              onClick={() => onChange(undefined)}
              className="max-lg:w-11 max-lg:!border-line-field max-lg:!px-0"
            >
              <span className="max-lg:hidden">Видалити</span>
            </Button>
          </div>
        </div>
      ) : (
        <PhotoField what="логотип" onSelect={upload} onRemove={() => onChange(undefined)} />
      )}
    </div>
  );
}

/** «Контактна інформація»: the shop, phones, e-mail, social networks and working hours. */
export function ContactsTab({ form, change, language, errors }: SettingsTabProps) {
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const isWide = useMediaQuery('(min-width: 1000px)');
  const { phones, emails, socials, hours } = form;

  function addSocial(network: string) {
    change({ socials: [...socials, newSocial(network)] });
    setIsSheetOpen(false);
  }
  const freeNetwork = () =>
    (NETWORKS.find(({ value }) => socials.every(({ network }) => network !== value)) ?? NETWORKS[0]).value;

  return (
    <div className="grid items-start gap-5 xl:grid-cols-2 max-lg:gap-3.5">
      <div className="flex min-w-0 flex-col gap-5 max-lg:gap-3.5">
        <Card isTight title="Магазин">
          <div className="flex flex-col gap-3 max-lg:gap-3.5">
            <TextField
              label="Назва сайту"
              placeholder="Наприклад, E-commerce"
              value={form.siteName}
              error={errors.siteName}
              onChange={(event) => change({ siteName: event.target.value })}
            />
            <LogoField logo={form.logo} onChange={(logo) => change({ logo })} />
          </div>
        </Card>
        <Card isTight title="Телефони">
          <SortableRows
            items={phones}
            onChange={(next) => change({ phones: next })}
            name={({ value }) => value || 'новий телефон'}
            addLabel="Додати телефон"
            onAdd={() => change({ phones: [...phones, newValue()] })}
          >
            {({ id, value }) => (
              <TextField
                type="tel"
                aria-label="Телефон"
                placeholder="+380 00 000 00 00"
                value={value}
                onChange={(event) => change({ phones: patchItem(phones, id, { value: event.target.value }) })}
                className="grow"
              />
            )}
          </SortableRows>
        </Card>
        <Card isTight title="E-mail">
          <SortableRows
            items={emails}
            onChange={(next) => change({ emails: next })}
            name={({ value }) => value || 'новий e-mail'}
            addLabel="Додати e-mail"
            onAdd={() => change({ emails: [...emails, newValue()] })}
          >
            {({ id, value }) => (
              <TextField
                type="email"
                aria-label="E-mail"
                placeholder="name@example.com"
                value={value}
                error={errors[`email:${id}`]}
                onChange={(event) => change({ emails: patchItem(emails, id, { value: event.target.value }) })}
                className="grow"
              />
            )}
          </SortableRows>
        </Card>
      </div>
      <div className="flex min-w-0 flex-col gap-5 max-lg:gap-3.5">
        <Card isTight title="Соціальні мережі">
          <SortableRows
            items={socials}
            onChange={(next) => change({ socials: next })}
            name={({ network }) => networkName(network)}
            mobileLabel={({ network }) => networkName(network)}
            addLabel="Додати соцмережу"
            onAdd={() => (isWide ? addSocial(freeNetwork()) : setIsSheetOpen(true))}
          >
            {({ id, network, url }) => (
              <>
                <Select
                  ariaLabel="Соцмережа"
                  options={NETWORKS}
                  value={network}
                  onChange={(next) => change({ socials: patchItem(socials, id, { network: next }) })}
                  className="w-40 shrink-0 max-lg:hidden"
                />
                <TextField
                  type="url"
                  aria-label={`Посилання: ${networkName(network)}`}
                  placeholder="https://"
                  value={url}
                  onChange={(event) => change({ socials: patchItem(socials, id, { url: event.target.value }) })}
                  inputClassName="text-ellipsis"
                  className="grow"
                />
              </>
            )}
          </SortableRows>
        </Card>
        <Card isTight title="Графік роботи">
          <SortableRows
            items={hours}
            onChange={(next) => change({ hours: next })}
            name={({ days }) => days[language] || days.uk || 'новий рядок'}
            addLabel="Додати рядок"
            onAdd={() => change({ hours: [...hours, newHours()] })}
          >
            {({ id, days, time }) => (
              <>
                <TextField
                  aria-label="Дні"
                  placeholder={days.uk || 'Дні'}
                  value={days[language]}
                  onChange={(event) =>
                    change({ hours: patchItem(hours, id, { days: { ...days, [language]: event.target.value } }) })
                  }
                  className="w-40 shrink-0 max-lg:w-auto max-lg:flex-1"
                />
                <TextField
                  aria-label="Години"
                  placeholder={time.uk || 'Години'}
                  value={time[language]}
                  onChange={(event) =>
                    change({ hours: patchItem(hours, id, { time: { ...time, [language]: event.target.value } }) })
                  }
                  className="flex-1"
                />
              </>
            )}
          </SortableRows>
        </Card>
      </div>
      <BottomSheet isOpen={isSheetOpen} onClose={() => setIsSheetOpen(false)} title="Додати соцмережу">
        <SheetOptions options={NETWORKS} onSelect={addSocial} />
      </BottomSheet>
    </div>
  );
}
