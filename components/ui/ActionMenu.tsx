'use client';

import type { ReactNode } from 'react';
import { Icon } from '@/components/icons/Icon';
import type { IconName } from '@/components/icons/paths';
import { cn } from '@/lib/cn';
import { OptionDot, PANEL, type Option } from './OptionList';
import { Popover, type TriggerProps } from './Popover';

export type Action = {
  label: string;
  icon?: IconName;
  dot?: Option['dot'];
  dotColor?: string;
  onSelect?: () => void;
  /** Second level that opens to the side. */
  children?: Action[];
};

const ITEM =
  'action-menu__item fill flex h-[38px] w-full shrink-0 items-center gap-2.5 rounded-6 px-2.5 text-left text-13 font-medium -outline-offset-2 [--fill:theme(colors.surface.switch)] disabled:opacity-50 aria-expanded:bg-surface-switch max-lg:h-11 max-lg:text-15';

function Content({ action }: { action: Action }) {
  return (
    <>
      <OptionDot option={{ value: action.label, ...action }} />
      {action.icon && <Icon name={action.icon} size={16} className="text-ink-medium" />}
      <span className="grow whitespace-nowrap">{action.label}</span>
      {action.children && <Icon name="arrowRight" size={14} stroke={1.167} className="text-ink-medium" />}
    </>
  );
}

function ActionList({ actions, close }: { actions: Action[]; close: () => void }) {
  return (
    <div className={cn(PANEL, 'flex min-w-[220px] flex-col gap-0.5 p-1.5')}>
      {actions.map((action) =>
        action.children ? (
          <Popover
            key={action.label}
            kind="menu"
            label={action.label}
            placement="right-start"
            trigger={(props) => (
              <button {...props} type="button" role="menuitem" data-item className={ITEM}>
                <Content action={action} />
              </button>
            )}
          >
            <ActionList actions={action.children} close={close} />
          </Popover>
        ) : (
          <button
            key={action.label}
            type="button"
            role="menuitem"
            data-item
            className={ITEM}
            onClick={() => {
              action.onSelect?.();
              close();
            }}
          >
            <Content action={action} />
          </button>
        ),
      )}
    </div>
  );
}

type ActionMenuProps = {
  actions: Action[];
  label: string;
  trigger: (props: TriggerProps) => ReactNode;
};

/** Menu of actions, for example «Масові дії». */
export function ActionMenu({ actions, label, trigger }: ActionMenuProps) {
  return (
    <Popover kind="menu" label={label} trigger={trigger}>
      {(close) => <ActionList actions={actions} close={close} />}
    </Popover>
  );
}
