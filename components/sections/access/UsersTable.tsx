'use client';

import { useState } from 'react';
import { Avatar } from '@/components/layout/Avatar';
import { Badge, StatusButton, StatusSelect } from '@/components/ui/Badge';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { DataTable } from '@/components/ui/DataTable';
import { IconButton } from '@/components/ui/IconButton';
import { MobileCard } from '@/components/ui/MobileCard';
import { PhoneLink } from '@/components/ui/PhoneLink';
import { SheetOptions } from '@/components/ui/SheetList';
import { useToast } from '@/components/ui/Toasts';
import { Toggle } from '@/components/ui/Toggle';
import { TEXT } from '@/config/texts';
import { ADMIN_ROLE, isLastAdmin, loginLabel, toRoleOptions, userInitials, userName } from '@/lib/access';
import { patchItem } from '@/lib/list';
import type { PanelUser, Role } from '@/types/access';
import type { Column } from '@/types/table';

type UsersTableProps = {
  users: PanelUser[];
  setUsers: (users: PanelUser[]) => void;
  roles: Role[];
};

export function UsersTable({ users, setUsers, roles }: UsersTableProps) {
  const showToast = useToast();
  const [removing, setRemoving] = useState<PanelUser>();
  /** User whose role is chosen in the bottom panel of a phone. */
  const [choosing, setChoosing] = useState<PanelUser>();
  const options = toRoleOptions(roles);
  const roleOf = (user: PanelUser) => options.find(({ value }) => value === user.role) ?? options[0];

  function setRole(user: PanelUser, role: string) {
    if (role === user.role) return;
    setUsers(patchItem(users, user.id, { role }));
    showToast(`Роль змінено на «${options.find(({ value }) => value === role)?.label}»`);
  }

  function remove() {
    setUsers(users.filter(({ id }) => id !== removing?.id));
    setRemoving(undefined);
    showToast('Користувача видалено');
  }

  const toggle = (user: PanelUser) => (
    <Toggle
      isOn={user.isOn}
      disabled={isLastAdmin(user, users)}
      onChange={(isOn) => setUsers(patchItem(users, user.id, { isOn }))}
      ariaLabel={`Може входити в панель: ${userName(user)}`}
    />
  );

  const buttons = (user: PanelUser, iconSize?: number) => (
    <>
      <IconButton
        icon="pencil"
        iconSize={iconSize}
        label={`${TEXT.edit}: ${userName(user)}`}
        href={`/access/${user.id}`}
      />
      {user.role !== ADMIN_ROLE && (
        <IconButton
          icon="trash"
          iconSize={iconSize}
          tone="danger"
          label={`${TEXT.remove}: ${userName(user)}`}
          onClick={() => setRemoving(user)}
        />
      )}
    </>
  );

  const columns: Column<PanelUser>[] = [
    {
      key: 'name',
      title: 'Користувач',
      width: 210,
      isFluid: true,
      pin: 'left',
      className: 'pl-5',
      cell: (user) => (
        <div className="flex items-center gap-2">
          <Avatar initials={userInitials(user)} className="size-9" />
          <span className="truncate font-medium">{userName(user)}</span>
        </div>
      ),
    },
    {
      key: 'email',
      title: 'E-mail',
      width: 270,
      className: 'pl-2.5',
      cell: ({ email }) => <span className="block truncate">{email}</span>,
    },
    {
      key: 'phone',
      title: 'Телефон',
      width: 190,
      className: 'pl-2.5',
      cell: ({ phone }) => <PhoneLink phone={phone} />,
    },
    {
      key: 'role',
      title: 'Роль',
      width: 220,
      className: 'pl-2.5',
      cell: (user) =>
        isLastAdmin(user, users) ? (
          <Badge tone="accent" className="lg:h-[25px] lg:px-2.5 lg:text-12">
            {roleOf(user).label}
          </Badge>
        ) : (
          <StatusSelect
            isTall
            label={`Роль, ${userName(user)}`}
            options={options}
            value={user.role}
            onChange={(role) => setRole(user, role)}
          />
        ),
    },
    { key: 'login', title: 'Останній вхід', width: 180, className: 'pl-2.5', cell: loginLabel },
    {
      key: 'state',
      title: 'Статус',
      width: 68,
      className: 'pl-2.5',
      cell: (user) => !isLastAdmin(user, users) && toggle(user),
    },
    {
      key: 'actions',
      title: <span className="sr-only">Дії</span>,
      width: 116,
      pin: 'right',
      // The pencils stand in one column, with the bin and without it
      cell: (user) => <div className="flex gap-2 pl-1">{buttons(user)}</div>,
    },
  ];

  return (
    <>
      <DataTable
        label="Користувачі"
        columns={columns}
        rows={users}
        rowId={({ id }) => id}
        rowName={userName}
        rowHeight={62}
        card={(user) => (
          <MobileCard
            title={userName(user)}
            heading={<span className={user.isOn ? undefined : 'text-ink-secondary'}>{userName(user)}</span>}
            subtitle={user.email}
            logo={<Avatar initials={userInitials(user)} className="mr-0.5 size-10 !text-13" />}
            rows={[
              { label: 'Телефон', value: <PhoneLink phone={user.phone} /> },
              { label: 'Останній вхід', value: loginLabel(user) },
              {
                label: 'Роль',
                value: isLastAdmin(user, users) ? (
                  <Badge tone="accent" className="!h-[23px] !text-12.5">
                    {roleOf(user).label}
                  </Badge>
                ) : (
                  <StatusButton
                    isLarge
                    status={roleOf(user)}
                    label={`Роль, ${userName(user)}`}
                    onClick={() => setChoosing(user)}
                  />
                ),
              },
            ]}
            actions={
              <>
                <div className="grow">{toggle(user)}</div>
                {buttons(user, 18)}
              </>
            }
          />
        )}
      />
      <BottomSheet isOpen={Boolean(choosing)} onClose={() => setChoosing(undefined)} title="Роль">
        <SheetOptions
          options={options}
          value={choosing?.role}
          onSelect={(role) => {
            if (choosing) setRole(choosing, role);
            setChoosing(undefined);
          }}
        />
      </BottomSheet>
      <ConfirmModal
        isOpen={Boolean(removing)}
        onClose={() => setRemoving(undefined)}
        onConfirm={remove}
        title="Видалити користувача?"
        text={removing && `${userName(removing)} більше не зможе увійти в панель.`}
      />
    </>
  );
}
