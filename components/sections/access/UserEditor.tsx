'use client';

import { useState } from 'react';
import { RecordPage } from '@/components/sections/catalog/RecordPage';
import { Card, DataRows } from '@/components/ui/Card';
import { TextField } from '@/components/ui/Field';
import { Select } from '@/components/ui/Select';
import { Toggle } from '@/components/ui/Toggle';
import { useRecordForm } from '@/hooks/useRecordForm';
import { ADMIN_ROLE, isLastAdmin, loginLabel, userName } from '@/lib/access';
import { formatMoment } from '@/lib/dates';
import { isEmail } from '@/lib/validate';
import type { PanelUser, Role } from '@/types/access';

type Form = PanelUser & {
  /** Heading of the page, made from the other fields. */
  name: string;
  password: string;
  repeat: string;
};
type Errors = Partial<Record<'firstName' | 'email' | 'role' | 'password' | 'repeat', string>>;

const PASSWORD_HINT = 'Мінімум 8 знаків, літери та цифри.';
const isGoodPassword = (text: string) => text.length >= 8 && /\p{L}/u.test(text) && /\d/.test(text);

type UserEditorProps = {
  /** Without an id it is a new user. */
  user: PanelUser;
  users: PanelUser[];
  roles: Role[];
};

export function UserEditor({ user, users, roles }: UserEditorProps) {
  const { id } = user;
  const state = useRecordForm<Form>({ ...user, name: userName(user), password: '', repeat: '' });
  const { form } = state;
  const [isChecked, setIsChecked] = useState(false);
  const isLocked = isLastAdmin(user, users);
  const change = (values: Partial<Form>) => state.change({ ...values, name: userName({ ...form, ...values }) });

  function check({ firstName, email, role, password, repeat }: Form): Errors {
    const login = email.trim().toLowerCase();
    const isTaken = users.some((other) => other.id !== id && other.email.toLowerCase() === login);
    return {
      ...(!firstName.trim() && { firstName: 'Вкажіть ім’я' }),
      ...(isTaken && { email: 'Цей e-mail уже зайнятий' }),
      ...(!isEmail(email) && { email: 'Перевірте e-mail' }),
      ...(!role && { role: 'Виберіть роль' }),
      // An empty password of a saved user means that it stays the same
      ...((password || !id) && !isGoodPassword(password) && { password: PASSWORD_HINT }),
      ...(password !== repeat && { repeat: 'Паролі не збігаються' }),
    };
  }
  const errors = isChecked ? check(form) : {};

  function save() {
    setIsChecked(true);
    const isValid = Object.keys(check(form)).length === 0;
    // BACKEND: the password goes to the server and is never sent back
    const isSaved = state.save('', (same) => ({ ...same, password: '', repeat: '' }), !isValid);
    if (isSaved) setIsChecked(false);
    return isSaved;
  }

  /** Props of a text field. */
  const field = (key: 'firstName' | 'lastName' | 'email' | 'phone' | 'password' | 'repeat') => ({
    value: form[key],
    autoComplete: key === 'password' || key === 'repeat' ? 'new-password' : 'off',
    onChange: (event: { target: { value: string } }) => change({ [key]: event.target.value }),
  });

  const roleSelect = (label?: string) => (
    <Select
      label={label}
      ariaLabel={label ? undefined : 'Роль'}
      placeholder="Виберіть роль"
      sheetTitle="Роль"
      options={roles.map((role) => ({ value: role.id, label: role.name }))}
      value={form.role}
      error={errors.role}
      disabled={isLocked}
      onChange={(role) => change({ role })}
    />
  );

  return (
    <RecordPage
      hasMobileTitle={!id}
      list="/access"
      id={id || undefined}
      isPermanent={user.role === ADMIN_ROLE}
      words={{
        create: 'Новий користувач',
        saved: 'Користувача збережено',
        removed: 'Користувача видалено',
        remove: 'Видалити користувача?',
      }}
      removeText={`${user.gender === 'female' ? 'Вона' : 'Він'} більше не зможе увійти в панель.`}
      state={state}
      onSave={save}
    >
      <div className="user-page flex flex-col gap-3.5 lg:gap-5 xl:flex-row">
        <div className="contents min-w-0 grow flex-col gap-5 xl:flex">
          <Card isTight title="Дані користувача" className="order-2 xl:order-none">
            <div className="grid gap-3.5 lg:grid-cols-2">
              <TextField label="Ім’я" placeholder="Наприклад, Ігор" error={errors.firstName} {...field('firstName')} />
              <TextField label="Прізвище" placeholder="Наприклад, Дяченко" {...field('lastName')} />
              <TextField
                label="E-mail для входу"
                type="email"
                placeholder="name@example.com"
                error={errors.email}
                {...field('email')}
              />
              <TextField label="Телефон" type="tel" placeholder="+380" {...field('phone')} />
              <div className="lg:hidden">{roleSelect('Роль')}</div>
            </div>
          </Card>
          <Card isTight title="Роль" className="order-3 xl:order-none max-lg:hidden">
            {roleSelect()}
          </Card>
        </div>
        <div className="contents w-[320px] shrink-0 flex-col gap-5 xl:flex xxl:w-[400px]">
          <Card isTight title="Статус" className="order-1 xl:order-none">
            <Toggle
              isOn={form.isOn}
              disabled={isLocked}
              onChange={(isOn) => change({ isOn })}
              label={form.isOn ? 'Увімкнено' : 'Вимкнено'}
              text={form.isOn ? 'Може входити в панель' : 'Не може входити в панель'}
            />
          </Card>
          <Card isTight title="Пароль" className="order-4 xl:order-none">
            <TextField
              label={id ? 'Новий пароль' : 'Пароль'}
              type="password"
              placeholder={id ? 'Введіть новий пароль' : 'Введіть пароль'}
              error={errors.password}
              {...field('password')}
            />
            <TextField
              label="Повторіть пароль"
              type="password"
              placeholder="Введіть ще раз"
              error={errors.repeat}
              {...field('repeat')}
            />
            {!errors.password && (
              <p className="text-12.5 leading-[15px] text-ink-secondary max-lg:text-13">{PASSWORD_HINT}</p>
            )}
          </Card>
          {id && (
            <Card isTight title="Історія" className="order-5 xl:order-none lg:[&_.data-rows]:gap-3.5">
              <DataRows
                rows={[
                  { label: user.addedBy.gender === 'female' ? 'Додала' : 'Додав', value: user.addedBy.name },
                  { label: 'Додано', value: formatMoment(user.addedAt, ', ') },
                  { label: 'Останній вхід', value: loginLabel(user) },
                ]}
              />
            </Card>
          )}
        </div>
      </div>
    </RecordPage>
  );
}
