'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { DataTable } from '@/components/ui/DataTable';
import { IconButton } from '@/components/ui/IconButton';
import { MobileCard } from '@/components/ui/MobileCard';
import { useToast } from '@/components/ui/Toasts';
import { TEXT } from '@/config/texts';
import { accessLines, ADMIN_ROLE } from '@/lib/access';
import type { PanelUser, Role } from '@/types/access';
import type { Column } from '@/types/table';
import { DeleteRole } from './DeleteRole';

type RolesTableProps = {
  roles: Role[];
  setRoles: (roles: Role[]) => void;
  users: PanelUser[];
};

export function RolesTable({ roles, setRoles, users }: RolesTableProps) {
  const showToast = useToast();
  const [removing, setRemoving] = useState<Role>();
  const countOf = ({ id }: Role) => users.filter(({ role }) => role === id).length;

  function remove() {
    setRoles(roles.filter(({ id }) => id !== removing?.id));
    setRemoving(undefined);
    showToast('Роль видалено');
  }

  const removeButton = (role: Role, iconSize?: number) =>
    role.id !== ADMIN_ROLE && (
      <IconButton
        icon="trash"
        iconSize={iconSize}
        tone="danger"
        label={`${TEXT.remove}: ${role.name}`}
        onClick={() => setRemoving(role)}
      />
    );

  const columns: Column<Role>[] = [
    {
      key: 'name',
      title: 'Роль',
      width: 280,
      pin: 'left',
      className: 'pl-5',
      cell: ({ name }) => <span className="font-semibold">{name}</span>,
    },
    {
      key: 'access',
      title: 'Доступ до розділів',
      width: 330,
      isFluid: true,
      className: 'pl-2.5',
      cell: (role) => (
        <ul className="flex flex-col gap-[5px] py-[13.5px] leading-[16px]">
          {accessLines(role).map(({ title, text }) => (
            <li key={title} className="text-ink-secondary">
              <span className="font-medium text-ink">{title}</span> {text}
            </li>
          ))}
        </ul>
      ),
    },
    { key: 'users', title: 'Користувачів', width: 160, className: 'pl-2.5', cell: countOf },
    {
      key: 'actions',
      title: <span className="sr-only">Дії</span>,
      width: 174,
      pin: 'right',
      className: 'pr-5',
      // The design has no buttons for the administrator: this role has all the rights
      cell: (role) =>
        role.id !== ADMIN_ROLE && (
          <div className="flex justify-end gap-2">
            <IconButton icon="pencil" label={`${TEXT.edit}: ${role.name}`} href={`/access/roles/${role.id}`} />
            {removeButton(role)}
          </div>
        ),
    },
  ];

  return (
    <>
      <DataTable
        label="Ролі"
        columns={columns}
        rows={roles}
        rowId={({ id }) => id}
        rowName={({ name }) => name}
        rowHeight={62}
        card={(role) => (
          <MobileCard
            title={role.name}
            hasPlainHead
            rows={[
              {
                label: 'Доступ до розділів',
                isStacked: true,
                value: (
                  <ul className="flex flex-col gap-1.5 font-normal">
                    {accessLines(role).map(({ title, text }) => (
                      <li key={title}>{text ? `${title} ${text}` : title}</li>
                    ))}
                  </ul>
                ),
              },
              { label: 'Користувачів', value: countOf(role) },
            ]}
            actions={
              <>
                <Button variant="secondary" icon="pencil" href={`/access/roles/${role.id}`} className="grow">
                  {TEXT.edit}
                </Button>
                {removeButton(role, 18)}
              </>
            }
          />
        )}
      />
      <DeleteRole role={removing} users={users} onClose={() => setRemoving(undefined)} onConfirm={remove} />
    </>
  );
}
