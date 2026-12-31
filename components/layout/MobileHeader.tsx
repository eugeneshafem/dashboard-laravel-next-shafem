'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useState } from 'react';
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
import { DollarRate } from './DollarRate';
import { LogoutButton } from './LogoutButton';
import { MenuButton } from './MenuButton';
import { SubMenuBox } from './SubMenuBox';

type MobileHeaderProps = { user: User; counters: Record<CounterKey, number>; dollarRate?: string };

/** The rate stands in the same place in the header and in the open menu. */
const RATE_CLASS = 'pr-1 text-14 [@media(max-width:350px)]:pr-0 [@media(max-width:350px)]:text-12';

/** Top bar with the menu on phones and tablets. A new page starts with a closed menu. */
export function MobileHeader(props: MobileHeaderProps) {
  const pathname = usePathname();
  return (
    <header className="mobile-header sticky top-0 z-100 flex h-[60px] items-center gap-2.5 border-b border-line bg-white px-4 lg:hidden print:hidden">
      <Link
        href="/orders"
        aria-label={`${SETTINGS.siteName}, на головну`}
        className="flex min-w-0 grow items-center gap-2.5"
      >
        <Avatar className="size-9" />
        <SiteName versionClass="text-ink-secondary" />
      </Link>
      <DollarRate rate={props.dollarRate} className={cn(RATE_CLASS, 'text-ink hover:text-accent-text')} />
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

/** First the cross turns back into lines (two steps of .burger in globals.css), then the menu fades, in ms. */
const CLOSE_TIME = 450;

function MobileMenu({ user, counters, dollarRate, pathname }: MobileHeaderProps & { pathname: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isCross, setIsCross] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const place = findPlace(pathname);
  const close = () => setIsOpen(false);

  // The menu is drawn with three lines first, or there is nothing to animate
  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => setIsCross(true), 50);
    return () => {
      window.clearTimeout(timer);
      setIsCross(false);
      setIsClosing(false);
    };
  }, [isOpen]);

  function closeSlowly() {
    setIsCross(false);
    setIsClosing(true);
    window.setTimeout(close, CLOSE_TIME);
  }

  return (
    <>
      <MenuButton
        label={TEXT.menu}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(true)}
        className="bg-surface-switch"
      />
      <Dialog
        isOpen={isOpen}
        onClose={close}
        label={TEXT.mainMenu}
        className={cn(
          'mobile-menu m-0 h-dvh max-h-none w-full max-w-none bg-nav text-white open:animate-[fadeIn_200ms]',
          isClosing && 'opacity-0 transition-opacity delay-300 duration-150',
        )}
      >
        <div className="flex min-h-full flex-col px-2">
          {/* The cross stands exactly where the menu button is in the header. */}
          <div className="mr-2 flex h-[60px] shrink-0 items-center gap-2.5 border-b border-transparent pl-2">
            <Icon name="logo" />
            <span className="grow">
              <SiteName versionClass="text-nav-note" />
            </span>
            <DollarRate
              rate={dollarRate}
              onNavigate={close}
              className={cn(RATE_CLASS, 'text-white hover:text-nav-accent')}
            />
            <MenuButton
              label={TEXT.close}
              isCross={isCross}
              onClick={closeSlowly}
              className="bg-nav-active-mobile"
              data-first-focus
            />
          </div>
          <nav aria-label={TEXT.mainMenu}>
            <ul>
              {MENU.map((group) => (
                <li key={group.title}>
                  {/* CLIENT: 15 px, in the design 11 */}
                  <p className="pb-1 pl-3.5 pt-3 text-15 font-medium uppercase leading-[18px] text-nav-label">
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
            <Avatar className="size-9" />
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
  const { isOpen, toggle } = useSubMenu(isCurrent, item.isFolded);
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
          size={20}
          stroke={1.6}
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
                  'flex h-[38px] items-center text-15 font-medium -outline-offset-2',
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
