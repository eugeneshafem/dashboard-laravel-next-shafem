'use client';

import { useUrlState } from '@/hooks/useUrlState';
import { cn } from '@/lib/cn';
import type { Language } from '@/types/language';
import { Icon } from '../icons/Icon';
import { UrlLink } from './UrlLink';

export type Tab<Value extends string = string> = { value: Value; label: string };

const TRACK = 'flex gap-[3px] rounded-9 bg-surface-switch p-[3px]';

/** CLIENT: every tab has its plate from the start, pressing changes only the colours. */
const plate = (isCurrent: boolean) =>
  cn(
    'flex items-center rounded-7 transition-colors duration-200',
    isCurrent ? 'bg-white font-semibold text-accent-text' : 'bg-white/50 font-medium text-ink-medium hover:text-ink',
  );

function TabName({ children }: { children: string }) {
  return (
    <span data-name={children} className="tab-name">
      {children}
    </span>
  );
}

type UrlTabsProps = {
  /** Key in the address: ?status=new. The first tab has no key. */
  param: string;
  tabs: readonly Tab[];
  label: string;
  /** On a phone takes only the width of the names. */
  isCompact?: boolean;
  /** Higher tabs of an edit page. */
  isLarge?: boolean;
};

/** Tabs above a table. The choice is kept in the address. */
export function UrlTabs({ param, tabs, label, isCompact, isLarge }: UrlTabsProps) {
  const { params, hrefWith } = useUrlState();
  const current = params.get(param) ?? tabs[0].value;
  return (
    <nav aria-label={label} className={cn(TRACK, 'url-tabs w-fit max-w-full flex-wrap', !isCompact && 'max-lg:w-full')}>
      {tabs.map((tab, index) => {
        const isCurrent = tab.value === current;
        return (
          <UrlLink
            key={tab.value}
            href={hrefWith({ [param]: index ? tab.value : null })}
            aria-current={isCurrent ? 'true' : undefined}
            className={cn(
              plate(isCurrent),
              'px-3 max-lg:h-9 max-lg:text-13.5',
              isLarge ? 'h-[34px] text-13 max-lg:!px-2.5' : 'h-[30px] text-12.5',
            )}
          >
            <TabName>{tab.label}</TabName>
          </UrlLink>
        );
      })}
    </nav>
  );
}

type SwitchProps<Value extends string> = {
  tabs: readonly Tab<Value>[];
  value: Value;
  onChange: (value: Value) => void;
  label: string;
  size?: 'md' | 'sm';
  className?: string;
};

/** Switch between two or three values inside a form. */
export function Switch<Value extends string>({
  tabs,
  value,
  onChange,
  label,
  size = 'md',
  className,
}: SwitchProps<Value>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(TRACK, 'switch', size === 'md' ? 'h-10' : 'h-7 max-lg:h-9', className)}
    >
      {tabs.map((tab) => {
        const isCurrent = tab.value === value;
        return (
          <button
            key={tab.value}
            type="button"
            aria-pressed={isCurrent}
            onClick={() => onChange(tab.value)}
            className={cn(
              plate(isCurrent),
              'justify-center whitespace-nowrap',
              size === 'md' ? 'flex-1 px-3 text-13' : 'px-2.5 text-11.5 max-lg:text-13',
            )}
          >
            <TabName>{tab.label}</TabName>
          </button>
        );
      })}
    </div>
  );
}

const LANGUAGES: Tab<Language>[] = [
  { value: 'uk', label: 'Українська' },
  { value: 'ru', label: 'Російська' },
  { value: 'en', label: 'Англійська' },
];

type LanguageTabsProps = {
  value: Language;
  onChange: (value: Language) => void;
  /** Languages that already have a translation. Without it the tabs have no marks. */
  translated?: readonly Language[];
};

/** Content languages of the edit page with the translation state. */
export function LanguageTabs({ value, onChange, translated }: LanguageTabsProps) {
  return (
    <div
      role="group"
      aria-label="Мова"
      className={cn(TRACK, 'language-tabs w-fit max-w-full flex-wrap', !translated && 'max-lg:w-full')}
    >
      {LANGUAGES.map((tab) => {
        const isCurrent = tab.value === value;
        const isReady = translated?.includes(tab.value);
        return (
          <button
            key={tab.value}
            type="button"
            aria-pressed={isCurrent}
            onClick={() => onChange(tab.value)}
            className={cn(
              plate(isCurrent),
              'h-[30px] gap-[7px] text-12.5 max-lg:h-9',
              translated ? 'px-3 max-lg:px-2.5' : 'px-3.5 max-lg:px-[13px] max-lg:text-13.5',
            )}
          >
            <TabName>{tab.label}</TabName>
            {translated && (
              <span
                role="img"
                aria-label={isReady ? 'є переклад' : 'немає перекладу'}
                className={cn(
                  'flex size-[15px] items-center justify-center rounded-full',
                  isReady ? 'bg-accent text-white' : 'bg-status-new text-10.5 font-bold leading-none text-ink',
                )}
              >
                {isReady ? <Icon name="checkLang" /> : '!'}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
