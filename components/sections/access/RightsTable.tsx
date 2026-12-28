'use client';

import { useState } from 'react';
import { Icon } from '@/components/icons/Icon';
import { Checkbox } from '@/components/ui/Checkbox';
import { useIsStuck } from '@/hooks/useIsStuck';
import { hasLevel, rightIds, SECTIONS, toggleAll, toggleLevel } from '@/lib/access';
import { cn } from '@/lib/cn';
import type { Rights } from '@/types/access';

type RightsProps = {
  rights: Rights;
  onChange: (rights: Rights) => void;
  /** The administrator: everything is allowed and cannot be changed. */
  isLocked?: boolean;
};

/** Three checkboxes of a row. They work for one subsection and for a whole section. */
const rightBoxes = (ids: string[], { rights, onChange, isLocked }: RightsProps) => {
  const common = { disabled: isLocked };
  return [
    {
      label: 'Усе',
      input: { ...common, checked: hasLevel(rights, ids, 'edit'), onChange: () => onChange(toggleAll(rights, ids)) },
    },
    {
      label: 'Перегляд',
      input: {
        ...common,
        checked: hasLevel(rights, ids, 'view'),
        onChange: () => onChange(toggleLevel(rights, ids, 'view')),
      },
    },
    {
      label: 'Редагування',
      input: {
        ...common,
        checked: hasLevel(rights, ids, 'edit'),
        onChange: () => onChange(toggleLevel(rights, ids, 'edit')),
      },
    },
  ];
};

/** Set of the ids where the pressed one is added or removed. */
function useIdSet(initial: string[]) {
  const [ids, setIds] = useState<ReadonlySet<string>>(new Set(initial));
  const toggle = (id: string) =>
    setIds((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  return { has: (id: string) => ids.has(id), toggle };
}

/** 62px of the top bar and 62px of the bar with the buttons */
const STICKY_TOP = 124;

/** Table of rights on a computer. All the sections are open, the heading stays on top. */
function DesktopRights(props: RightsProps) {
  const closed = useIdSet([]);
  const { ref, isStuck } = useIsStuck(STICKY_TOP);
  const cells = (title: string, ids: string[]) =>
    rightBoxes(ids, props).map(({ label, input }) => (
      <td key={label} className="relative pl-2.5">
        <Checkbox isCell aria-label={`${title}: ${label}`} {...input} />
      </td>
    ));

  return (
    <div className="rights-table rounded-9 border border-line bg-surface-table max-lg:hidden">
      <div ref={ref} />
      <table className="w-full table-fixed border-separate border-spacing-0 text-left">
        <caption className="sr-only">Права</caption>
        <colgroup>
          <col />
          <col className="w-[110px] xl:w-[180px]" />
          <col className="w-[110px] xl:w-[180px]" />
          <col className="w-[130px] xl:w-[180px]" />
        </colgroup>
        <thead>
          <tr
            className={cn(
              'h-[43px] [&>th]:sticky [&>th]:top-[124px] [&>th]:z-10 [&>th]:border-b [&>th]:border-line [&>th]:text-13 [&>th]:font-semibold',
              isStuck
                ? // The white line goes to the edges of the page
                  'rights-table__stuck [&>th]:bg-white'
                : '[&>th]:bg-surface-table first:[&>th]:rounded-tl-9 last:[&>th]:rounded-tr-9',
            )}
          >
            <th scope="col" className="pl-4">
              Розділ
            </th>
            {['Усе', 'Перегляд', 'Редагування'].map((title) => (
              <th key={title} scope="col" className="pl-2.5">
                {title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="[&>tr:last-child>*]:border-b-0 [&>tr>*]:border-b [&>tr>*]:border-line [&>tr>*]:py-0 [&>tr]:h-[42px]">
          {SECTIONS.flatMap((section) => {
            const isOpen = !closed.has(section.id);
            const isGroup = section.children.length > 0;
            return [
              <tr key={section.id} className={isGroup ? 'bg-surface-switch' : 'hover:bg-row-hover'}>
                <th scope="row" className="pl-4 text-13 font-semibold">
                  {isGroup ? (
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => closed.toggle(section.id)}
                      className="flex h-10 w-full items-center gap-2.5 text-left -outline-offset-2"
                    >
                      <Icon
                        name="chevronDown"
                        size={14}
                        stroke={1.5}
                        className={cn('transition-transform duration-200', !isOpen && '-rotate-90')}
                      />
                      {section.title}
                    </button>
                  ) : (
                    <span className="block pl-6">{section.title}</span>
                  )}
                </th>
                {cells(section.title, rightIds(section))}
              </tr>,
              ...(isOpen ? section.children : []).map((child) => (
                <tr key={`${section.id} ${child.id}`} className="hover:bg-row-hover">
                  <th scope="row" className="pl-[42px] text-13 font-normal">
                    {child.title}
                  </th>
                  {cells(child.title, [child.id])}
                </tr>
              )),
            ];
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Cards on a phone: one section is one card. Only the first one is open. */
function MobileRights(props: RightsProps) {
  const opened = useIdSet([SECTIONS[0].id]);

  /** «Усе» stands on the right, the caption goes before the box. */
  const allBox = (title: string, ids: string[]) => {
    const { label, input } = rightBoxes(ids, props)[0];
    return (
      <Checkbox aria-label={`${title}: ${label}`} className="shrink-0 flex-row-reverse !gap-3" {...input}>
        <span className="text-13 font-medium leading-[16px]">{label}</span>
      </Checkbox>
    );
  };
  const levelBoxes = (title: string, ids: string[]) => (
    <div className="grid grid-cols-2 gap-3">
      {rightBoxes(ids, props)
        .slice(1)
        .map(({ label, input }) => (
          <Checkbox key={label} aria-label={`${title}: ${label}`} className="!gap-2.5" {...input}>
            <span className="text-14 text-ink">{label}</span>
          </Checkbox>
        ))}
    </div>
  );

  return (
    <div className="rights-cards flex flex-col gap-3.5 lg:hidden">
      <h2 className="text-18 font-semibold leading-[22px]">Права</h2>
      {SECTIONS.map((section) => {
        const isOpen = opened.has(section.id);
        const isGroup = section.children.length > 0;
        return (
          <section key={section.id} className="rounded-12 border border-line bg-white">
            <div className="flex h-[54px] items-center gap-2.5 px-3.5">
              <h3 className="min-w-0 grow">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => opened.toggle(section.id)}
                  className="flex h-[54px] w-full items-center gap-2.5 text-left text-15 font-semibold leading-[18px]"
                >
                  <Icon
                    name="chevronUp"
                    size={18}
                    className={cn('transition-transform duration-200', !isOpen && 'rotate-180')}
                  />
                  {section.title}
                </button>
              </h3>
              {allBox(section.title, rightIds(section))}
            </div>
            {isOpen &&
              (isGroup ? (
                section.children.map((child) => (
                  <div key={child.id} className="flex flex-col gap-3 border-t border-line p-3.5 pt-[13px]">
                    <div className="flex items-center justify-between gap-2.5">
                      <h4 className="text-14.5 font-semibold leading-[18px]">{child.title}</h4>
                      {allBox(child.title, [child.id])}
                    </div>
                    {levelBoxes(child.title, [child.id])}
                  </div>
                ))
              ) : (
                <div className="border-t border-line p-3.5 pt-[13px]">
                  {levelBoxes(section.title, rightIds(section))}
                </div>
              ))}
          </section>
        );
      })}
    </div>
  );
}

/** What a role may see and change: a table on a computer, cards on a phone. */
export function RightsTable(props: RightsProps) {
  return (
    <>
      <DesktopRights {...props} />
      <MobileRights {...props} />
    </>
  );
}
