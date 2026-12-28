'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useId, useState } from 'react';
import { Icon } from '@/components/icons/Icon';
import { Dialog } from '@/components/ui/Dialog';
import { MENU, type CounterKey, type MenuItem } from '@/config/menu';
import { SETTINGS } from '@/config/settings';
import { TEXT } from '@/config/texts';
import { useSubMenu } from '@/hooks/useSubMenu';
import { cn } from '@/lib/cn';
import { findPlace, type MenuPlace } from '@/lib/menu';
import type { User } from '@/types/user';
import { Avatar } from './Avatar';
import { LogoutButton } from './LogoutButton';
import { SubMenuBox } from './SubMenuBox';

type MobileHeaderProps = { user: User; counters: Record<CounterKey, number> };

/** Top bar with the menu on phones and tablets. A new page starts with a closed menu. */
export function MobileHeader(props: MobileHeaderProps) {
  const pathname = usePathname();
  return (
    <header className="mobile-header sticky top-0 z-100 flex h-[60px] items-center gap-2.5 border-b border-line bg-white pl-4 pr-1.5 lg:hidden print:hidden">
      <Avatar initials={props.user.initials} className="size-9" />
      <Link
        href="/orders"
        aria-label={`${SETTINGS.siteName}, на головну`}
        className="flex min-w-0 grow items-center gap-2.5"
      >
        <Icon name="logo" />
        <SiteName versionClass="text-ink-secondary" />
      </Link>
      <MobileMenu key={pathname} pathname={pathname} {...props} />
    </header>
  );
}

function SiteName({ versionClass }: { versionClass: string }) {
  return (
    <span className="flex items-baseline gap-1.5 whitespace-nowrap">
      <span className="text-15 font-semibold leading-[18px]">{SETTINGS.siteName}</span>
      <span className={cn('text-12 font-medium leading-[15px]', versionClass)}>{SETTINGS.version}</span>
    </span>
  );
}

const ICON_BUTTON = 'flex size-11 shrink-0 items-center justify-center rounded-8 -outline-offset-2';

function MobileMenu({ user, counters, pathname }: MobileHeaderProps & { pathname: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isTapped, setIsTapped] = useState(false);
  const place = findPlace(pathname);
  const close = () => setIsOpen(false);

  return (
    <>
      <button
        type="button"
        aria-label={TEXT.menu}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={(event) => {
          // Enter and Space give 0 clicks.
          setIsTapped(event.detail > 0);
          setIsOpen(true);
        }}
        className={ICON_BUTTON}
      >
        {/* CLIENT: bigger than in the design */}
        <Icon name="menu" size={30} stroke={1.8} />
      </button>
      <Dialog
        isOpen={isOpen}
        onClose={close}
        label={TEXT.mainMenu}
        hasQuietFocus={isTapped}
        className="mobile-menu m-0 h-dvh max-h-none w-full max-w-none bg-nav text-white open:animate-[fadeIn_200ms]"
      >
        <div className="flex min-h-full flex-col px-2">
          {/* The cross stands exactly where the menu button is in the header. */}
          <div className="-mr-0.5 flex h-[60px] shrink-0 items-center gap-2.5 border-b border-transparent pl-2">
            <Icon name="logo" />
            <span className="grow">
              <SiteName versionClass="text-nav-note" />
            </span>
            <button type="button" aria-label={TEXT.close} onClick={close} className={ICON_BUTTON}>
              <Icon name="close" size={22} stroke={1.35} />
            </button>
          </div>
          <nav aria-label={TEXT.mainMenu}>
            <ul>
              {MENU.map((group) => (
                <li key={group.title}>
                  <p className="pb-0.5 pl-3.5 pt-2 text-11 font-medium uppercase leading-[13px] text-nav-label">
                    {group.title}
                  </p>
                  <ul>
                    {group.items.map((item) => {
                      return (
                        <MobileItem
                          key={item.href}
                          item={item}
                          place={place}
                          counter={item.counter && counters[item.counter]}
                          onNavigate={close}
                        />
                      );
                    })}
                  </ul>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-auto flex items-center gap-3 pb-5 pl-3.5 pr-1.5 pt-3.5">
            <Avatar initials={user.initials} className="size-9" />
            <div className="flex grow flex-col gap-0.5">
              <span className="text-14 font-semibold leading-[17px]">{user.name}</span>
              <span className="text-12 leading-[15px] text-nav-note">{user.role}</span>
            </div>
            <LogoutButton isInMenu />
          </div>
        </div>
      </Dialog>
    </>
  );
}

type MobileItemProps = { item: MenuItem; place?: MenuPlace; counter?: number; onNavigate: () => void };

function MobileItem({ item, place, counter, onNavigate }: MobileItemProps) {
  const id = useId();
  const isCurrent = place?.item === item;
  const { isOpen, toggle } = useSubMenu(isCurrent);
  const className = cn(
    'mobile-menu__link flex h-[46px] w-full items-center gap-3.5 rounded-8 px-3.5 text-left text-15 font-medium -outline-offset-2',
    isCurrent ? 'bg-nav-active-mobile text-nav-accent' : 'text-nav-text',
  );
  const content = (
    <>
      <Icon name={item.icon} />
      <span className="grow">{item.title}</span>
      {Boolean(counter) && (
        <span className="flex h-6 min-w-6 items-center justify-center rounded-12 bg-nav-counter-mobile px-1.5 text-12 font-semibold text-nav-accent">
          {counter}
        </span>
      )}
    </>
  );

  if (!item.children) {
    return (
      <li>
        <Link href={item.href} onClick={onNavigate} aria-current={isCurrent ? 'page' : undefined} className={className}>
          {content}
        </Link>
      </li>
    );
  }
  return (
    <li>
      <button type="button" aria-expanded={isOpen} aria-controls={id} onClick={toggle} className={className}>
        {content}
        <Icon
          name="chevronDown"
          size={16}
          stroke={1.35}
          className={cn('transition-transform duration-200', isOpen && 'rotate-180')}
        />
      </button>
      <SubMenuBox id={id} isOpen={isOpen}>
        <ul className="sub-menu pb-1 pl-[46px] pt-0.5">
          {item.children.map((sub) => (
            <li key={sub.href}>
              <Link
                href={sub.href}
                onClick={onNavigate}
                aria-current={place?.page === sub ? 'page' : undefined}
                className={cn(
                  'flex h-[38px] items-center text-14 font-medium -outline-offset-2',
                  place?.page === sub ? 'text-nav-accent' : 'text-nav-text',
                )}
              >
                {sub.title}
              </Link>
            </li>
          ))}
        </ul>
      </SubMenuBox>
    </li>
  );
}
