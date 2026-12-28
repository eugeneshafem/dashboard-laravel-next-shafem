'use client';

import { Icon } from '@/components/icons/Icon';
import { IconButton } from '@/components/ui/IconButton';
import { TEXT } from '@/config/texts';

/** BACKEND: end the session here and open the sign-in page. There is no sign-in page in the design yet. */
function logout() {}

export function LogoutButton({ isInMenu }: { isInMenu?: boolean }) {
  if (!isInMenu) return <IconButton icon="logout" label={TEXT.logout} onClick={logout} />;
  return (
    <button
      type="button"
      aria-label={TEXT.logout}
      onClick={logout}
      className="flex size-11 shrink-0 items-center justify-center rounded-8 text-white -outline-offset-2"
    >
      <Icon name="logout" size={20} stroke={1.35} />
    </button>
  );
}
