'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useId } from 'react';
import { Icon } from '@/components/icons/Icon';
import { MENU, type CounterKey, type MenuGroup, type MenuItem } from '@/config/menu';
import { TEXT } from '@/config/texts';
import { useSubMenu } from '@/hooks/useSubMenu';
import { cn } from '@/lib/cn';
import { findPlace, type MenuPlace } from '@/lib/menu';
import { Brand } from './Brand';
import { toggleNav } from './navState';
import { SubMenuBox } from './SubMenuBox';

type Counters = Record<CounterKey, number>;

/** Side menu of the desktop version: wide with captions or narrow with icons. CLIENT: texts are bigger than in the design. */
export function Sidebar({ counters }: { counters: Counters }) {
  const place = findPlace(usePathname());
  return (
    <aside className="sidebar sticky top-0 z-110 h-dvh w-64 shrink-0 bg-nav nav-narrow:w-[72px] max-lg:hidden print:hidden">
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
      {/* CLIENT: bigger than in the design (24 px) and in the middle of the top bar */}
      <button
        type="button"
        onClick={toggleNav}
        className="sidebar__toggle absolute -right-4 top-[15px] flex size-8 items-center justify-center rounded-full border border-line bg-white before:absolute before:-inset-2"
      >
        <Icon name="arrowLeft" size={17} stroke={1.6} className="nav-narrow:rotate-180" />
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
  return (
    <li className="flex flex-col gap-0.5 nav-narrow:gap-1">
      {hasDivider && <span className="mx-auto hidden h-px w-8 bg-nav-divider nav-narrow:block" />}
      {/* CLIENT: a plain caption, the group does not fold */}
      <p
        id={id}
        className="flex h-[26px] items-center px-3 text-11 font-semibold uppercase tracking-[0.12em] text-nav-label nav-narrow:hidden"
      >
        {group.title}
      </p>
      <ul aria-labelledby={id} className="flex flex-col gap-0.5 nav-narrow:gap-1">
        {group.items.map((item) => (
          <Item key={item.href} item={item} place={place} counter={item.counter && counters[item.counter]} />
        ))}
      </ul>
    </li>
  );
}

type ItemProps = { item: MenuItem; place?: MenuPlace; counter?: number };

function Item({ item, place, counter }: ItemProps) {
  const id = useId();
  const isCurrent = place?.item === item;
  const { isOpen, toggle } = useSubMenu(isCurrent, item.isFolded);
  const className = cn(
    'sidebar__link fill h-9 w-full items-center gap-3 rounded-8 px-3 text-left text-14 font-medium -outline-offset-2 [--fill:theme(colors.nav.hover)] nav-narrow:mx-auto nav-narrow:h-10 nav-narrow:w-11 nav-narrow:justify-center nav-narrow:px-0',
    isCurrent ? 'bg-nav-active text-nav-accent' : 'text-nav-text transition-[color,--fill-o] hover:text-white',
  );
  const content = (
    <>
      <Icon name={item.icon} />
      <span className="grow truncate nav-narrow:sr-only">{item.title}</span>
      {Boolean(counter) && (
        <span className="rounded-10 bg-nav-counter-bg px-[7px] py-0.5 text-11 font-semibold leading-140 text-nav-counter nav-narrow:absolute nav-narrow:right-1.5 nav-narrow:top-[7px] nav-narrow:size-2 nav-narrow:overflow-hidden nav-narrow:bg-nav-accent nav-narrow:p-0 nav-narrow:text-transparent">
          {counter}
        </span>
      )}
    </>
  );

  return (
    <li className={cn(isCurrent && (item.children ? 'current-menu-ancestor' : 'current-menu-item'))}>
      {/* The narrow menu has no room for the nested list: there the icon leads to the section. */}
      <Link
        href={item.href}
        title={item.title}
        aria-current={isCurrent && !item.children ? 'page' : undefined}
        className={cn(className, item.children ? 'hidden nav-narrow:flex' : 'flex')}
      >
        {content}
      </Link>
      {item.children && (
        <>
          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls={id}
            onClick={toggle}
            className={cn(className, 'flex nav-narrow:hidden')}
          >
            {content}
            <Icon
              name="chevronDown"
              size={16}
              stroke={1.35}
              className={cn('transition-transform duration-200', isOpen && 'rotate-180')}
            />
          </button>
          <SubMenuBox id={id} isOpen={isOpen} className="nav-narrow:hidden">
            <div className="pb-1.5 pl-2.5 pt-1">
              <ul className="sub-menu border-l border-nav-branch pl-2">
                {item.children.map((sub) => {
                  const isPage = place?.page === sub;
                  return (
                    <li key={sub.href} className={cn(isPage && 'current-menu-item')}>
                      <Link
                        href={sub.href}
                        aria-current={isPage ? 'page' : undefined}
                        className={cn(
                          'flex h-8 items-center whitespace-nowrap rounded-6 pl-2 text-13 font-medium -outline-offset-2',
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
          </SubMenuBox>
        </>
      )}
    </li>
  );
}
