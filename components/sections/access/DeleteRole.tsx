'use client';

import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { userName } from '@/lib/access';
import type { PanelUser, Role } from '@/types/access';

type DeleteRoleProps = {
  /** Empty while the window is closed. */
  role?: Role;
  users: PanelUser[];
  onClose: () => void;
  onConfirm: () => void;
};

/** A role that somebody has cannot be deleted: the window says who has it. */
export function DeleteRole({ role, users, onClose, onConfirm }: DeleteRoleProps) {
  const owners = users.filter((user) => role && user.role === role.id);
  const isUsed = owners.length > 0;
  const names = owners.map(userName).join(', ');
  const whom = owners.length > 1 ? 'їм' : owners[0]?.gender === 'female' ? 'їй' : 'йому';
  return (
    <ConfirmModal
      isOpen={Boolean(role)}
      onClose={onClose}
      onConfirm={onConfirm}
      isNotice={isUsed}
      title={isUsed ? 'Цю роль не можна видалити' : 'Видалити роль?'}
      text={
        isUsed
          ? `Її ${owners.length > 1 ? 'мають' : 'має'} ${names}. Спочатку дайте ${whom} іншу роль.`
          : `Роль «${role?.name}» ніхто не використовує.`
      }
    />
  );
}
