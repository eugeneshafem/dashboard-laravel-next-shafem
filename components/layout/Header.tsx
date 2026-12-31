import { SETTINGS } from '@/config/settings';
import type { User } from '@/types/user';
import { Avatar } from './Avatar';
import { BackLink } from './BackLink';
import { DollarRate } from './DollarRate';
import { LogoutButton } from './LogoutButton';

type HeaderProps = {
  user: User;
  dollarRate?: string;
};

/** Top bar of the desktop version. */
export function Header({ user, dollarRate }: HeaderProps) {
  return (
    <header className="header sticky top-0 z-100 flex h-[62px] items-center justify-between border-b border-line bg-surface px-6 max-lg:hidden print:hidden">
      <BackLink />
      <div className="ml-auto flex items-center gap-3">
        <DollarRate rate={dollarRate} className="pr-2 text-12 text-ink hover:text-accent-text" />
        <span className="pr-2 text-12 font-medium text-ink-secondary nav-narrow:hidden">{SETTINGS.version}</span>
        <Avatar className="size-[34px]" />
        <div className="flex flex-col gap-px">
          <span className="text-13 font-semibold leading-[16px]">{user.name}</span>
          <span className="text-11.5 leading-[14px] text-ink-secondary">{user.role}</span>
        </div>
        <LogoutButton />
      </div>
    </header>
  );
}
