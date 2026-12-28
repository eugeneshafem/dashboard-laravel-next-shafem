'use client';

import { useState } from 'react';
import { Icon } from '@/components/icons/Icon';
import { Button } from '@/components/ui/Button';
import { PageHead } from '@/components/ui/PageHead';
import { UrlTabs } from '@/components/ui/Tabs';
import { useUrlState } from '@/hooks/useUrlState';
import { ACCESS_TABS } from '@/lib/access';
import { pageCrumbs } from '@/lib/menu';
import type { PanelUser, Role } from '@/types/access';
import { RolesTable } from './RolesTable';
import { UsersTable } from './UsersTable';

const TITLE = 'Доступ до адмін-панелі';

type AccessBoardProps = { initialUsers: PanelUser[]; initialRoles: Role[] };

/** Users and roles: two tabs of one page. */
export function AccessBoard({ initialUsers, initialRoles }: AccessBoardProps) {
  const { params } = useUrlState();
  // STUB: changes live until the page is reloaded. BACKEND: send them to the API.
  const [users, setUsers] = useState(initialUsers);
  const [roles, setRoles] = useState(initialRoles);
  const isRoles = params.get('tab') === 'roles';
  const add = isRoles
    ? { label: 'Додати роль', href: '/access/roles/new' }
    : { label: 'Додати користувача', href: '/access/new' };

  return (
    <>
      <PageHead
        isTight
        crumbs={pageCrumbs('/access')}
        title={TITLE}
        actions={
          <Button href={add.href} icon="plus">
            {add.label}
          </Button>
        }
      />
      <div className="flex items-center justify-between gap-3">
        <UrlTabs isCompact param="tab" tabs={ACCESS_TABS} label={TITLE} />
        <Button href={add.href} aria-label={add.label} className="w-11 !px-0 lg:hidden">
          <Icon name="plus" size={20} stroke={1.5} />
        </Button>
      </div>
      {isRoles ? (
        <RolesTable roles={roles} setRoles={setRoles} users={users} />
      ) : (
        <UsersTable users={users} setUsers={setUsers} roles={roles} />
      )}
    </>
  );
}
