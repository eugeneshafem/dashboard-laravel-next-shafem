'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { RecordPage } from '@/components/sections/catalog/RecordPage';
import { Card } from '@/components/ui/Card';
import { TextField } from '@/components/ui/Field';
import { useToast } from '@/components/ui/Toasts';
import { useRecordForm } from '@/hooks/useRecordForm';
import { ADMIN_ROLE, FULL_RIGHTS } from '@/lib/access';
import type { PanelUser, Role } from '@/types/access';
import { DeleteRole } from './DeleteRole';
import { RightsTable } from './RightsTable';

const LIST = '/access?tab=roles';

type RoleEditorProps = {
  /** Without an id it is a new role. */
  role: Role;
  /** They tell whether the role can be deleted. */
  users: PanelUser[];
};

export function RoleEditor({ role, users }: RoleEditorProps) {
  const router = useRouter();
  const showToast = useToast();
  const state = useRecordForm(role);
  const { form, change, nameError } = state;
  const [isRemoving, setIsRemoving] = useState(false);
  const isAdmin = role.id === ADMIN_ROLE;

  return (
    <RecordPage
      isLong
      hasMobileTitle={!role.id}
      list={LIST}
      id={role.id || undefined}
      isPermanent={isAdmin}
      words={{ create: 'Нова роль', saved: 'Роль збережено', removed: 'Роль видалено', remove: 'Видалити роль?' }}
      state={state}
      onSave={() => state.save('Вкажіть назву')}
      onRemove={() => setIsRemoving(true)}
    >
      <Card isTight title="Роль">
        <TextField
          label="Назва"
          placeholder="Наприклад, Бухгалтер"
          value={form.name}
          error={nameError}
          onChange={(event) => change({ name: event.target.value })}
        />
      </Card>
      <RightsTable
        rights={isAdmin ? FULL_RIGHTS : form.rights}
        onChange={(rights) => change({ rights })}
        isLocked={isAdmin}
      />
      <DeleteRole
        role={isRemoving ? state.saved : undefined}
        users={users}
        onClose={() => setIsRemoving(false)}
        onConfirm={() => {
          showToast('Роль видалено');
          router.push(LIST);
        }}
      />
    </RecordPage>
  );
}
