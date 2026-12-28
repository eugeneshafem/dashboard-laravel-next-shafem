'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useId, useState } from 'react';
import { Icon } from '@/components/icons/Icon';
import { MENU, type CounterKey, type MenuGroup, type MenuItem } from '@/config/menu';
import { TEXT } from '@/config/texts';
import { cn } from '@/lib/cn';
import { findPlace, type MenuPlace } from '@/lib/menu';
import { Brand } from './Brand';
import { toggleNav } from './navState';

type Counters = Record<CounterKey, number>;

/** Side menu of the desktop version: wide with captions or narrow with icons. */
export function Sidebar({ counters }: { counters: Counters }) {
  const place = findPlace(usePathname());
  return (
    <aside className="sidebar sticky top-0 z-100 h-dvh w-64 shrink-0 bg-nav nav-narrow:w-[72px] max-lg:hidden print:hidden">
      <div className="flex h-full flex-col overflow-y-auto overflow-x-hidden [scrollbar-color:theme(colors.nav.branch)_transparent] [scrollbar-width:thin]">
        <Brand />
        <nav aria-label={TEXT.mainMenu}>
          <ul className="flex flex-col gap-3.5 px-3 pb-5 pt-4 nav-narrow:gap-1 nav-narrow:px-3.5 nav-narrow:pt-1">
            {MENU.map((group, index) => (
              <Group key={group.title} hasDivider={index > 0} group={group} place={place} counters={counters} />
            ))}
          </ul>
        </nav>
      </div>
      <button
        type="button"
        onClick={toggleNav}
        className="sidebar__toggle absolute -right-3 top-[78px] flex size-6 items-center justify-center rounded-full border border-line bg-white before:absolute before:-inset-2"
      >
        <Icon name="arrowLeft" size={13} stroke={1.354} className="nav-narrow:rotate-180" />
        <span className="sr-only nav-narrow:hidden">{TEXT.narrowMenu}</span>
        <span className="sr-only nav-wide:hidden">{TEXT.wideMenu}</span>
      </button>
    </aside>
  );
}

type GroupProps = {
  group: MenuGroup;
  /** Line between the groups of the narrow menu. */ hasDivider: boolean;
  place?: MenuPlace;
  counters: Counters;
};

function Group({ group, hasDivider, place, counters }: GroupProps) {
  const id = useId();
  const [isOpen, setIsOpen] = useState(true);
  return (
    <li className="flex flex-col gap-0.5 nav-narrow:gap-1">
      {hasDivider && <span className="mx-auto hidden h-px w-8 bg-nav-divider nav-narrow:block" />}
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={id}
        onClick={() => setIsOpen(!isOpen)}
        className="flex h-[26px] items-center justify-between rounded-6 px-3 text-10 font-semibold uppercase tracking-[0.12em] text-nav-label -outline-offset-2 nav-narrow:hidden"
      >
        {group.title}
        <Icon name="chevronDown" size={12} stroke={1} className={cn('transition-transform', !isOpen && '-rotate-90')} />
      </button>
      <ul id={id} className={cn('flex flex-col gap-0.5 nav-narrow:flex nav-narrow:gap-1', !isOpen && 'hidden')}>
        {group.items.map((item) => (
          <Item key={item.href} item={item} place={place} counter={item.counter && counters[item.counter]} />
        ))}
      </ul>
    </li>
  );
}

type ItemProps = { item: MenuItem; place?: MenuPlace; counter?: number };

function Item({ item, place, counter }: ItemProps) {
  const isCurrent = place?.item === item;
  return (
    <li className={cn(isCurrent && (item.children ? 'current-menu-ancestor' : 'current-menu-item'))}>
      <Link
        href={item.href}
        title={item.title}
        aria-current={isCurrent && !item.children ? 'page' : undefined}
        className={cn(
          'sidebar__link fill flex h-9 items-center gap-3 rounded-8 px-3 text-13 font-medium -outline-offset-2 [--fill:theme(colors.nav.hover)] nav-narrow:mx-auto nav-narrow:h-10 nav-narrow:w-11 nav-narrow:justify-center nav-narrow:px-0',
          isCurrent ? 'bg-nav-active text-nav-accent' : 'text-nav-text transition-[color,--fill-o] hover:text-white',
        )}
      >
        <Icon name={item.icon} />
        <span className="grow truncate nav-narrow:sr-only">{item.title}</span>
        {Boolean(counter) && (
          <span className="rounded-10 bg-nav-counter-bg px-[7px] py-0.5 text-11 font-semibold leading-140 text-nav-counter nav-narrow:absolute nav-narrow:right-1.5 nav-narrow:top-[7px] nav-narrow:size-2 nav-narrow:overflow-hidden nav-narrow:bg-nav-accent nav-narrow:p-0 nav-narrow:text-transparent">
            {counter}
          </span>
        )}
      </Link>
      {item.children && (
        <div className={cn('pb-1.5 pl-3.5 pt-1 nav-narrow:hidden', !isCurrent && 'hidden')}>
          <ul className="sub-menu border-l border-nav-branch pl-2.5">
            {item.children.map((sub) => {
              const isPage = place?.page === sub;
              return (
                <li key={sub.href} className={cn(isPage && 'current-menu-item')}>
                  <Link
                    href={sub.href}
                    aria-current={isPage ? 'page' : undefined}
                    className={cn(
                      'flex h-8 items-center whitespace-nowrap rounded-6 pl-2 text-12.5 font-medium -outline-offset-2',
                      isPage ? 'text-nav-accent' : 'text-nav-text transition-colors hover:text-white',
                    )}
                  >
                    {sub.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </li>
  );
}
