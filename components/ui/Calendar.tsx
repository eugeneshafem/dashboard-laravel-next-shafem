'use client';

import { useState } from 'react';
import { TEXT } from '@/config/texts';
import { addMonths, formatDate, monthTitle, monthWeeks, today, WEEKDAYS, type IsoDate } from '@/lib/dates';
import { cn } from '@/lib/cn';
import { Button } from './Button';
import { IconButton } from './IconButton';

export type DateRange = { from?: IsoDate; to?: IsoDate };

type CalendarProps = {
  value: DateRange;
  onChange: (value: DateRange) => void;
  /** range: the first click is the start, the second is the end. */
  mode?: 'range' | 'single';
  /** Later days cannot be chosen. */
  max?: IsoDate;
  /** lg: the whole width of the mobile panel, without the hint and the reset button. */
  size?: 'md' | 'lg';
  className?: string;
};

export function Calendar({ value, onChange, mode = 'range', max, size = 'md', className }: CalendarProps) {
  const [month, setMonth] = useState(value.to ?? value.from ?? today());
  const { from } = value;
  const to = value.to ?? from;
  const now = today();
  const isLarge = size === 'lg';

  function choose(day: IsoDate) {
    if (mode === 'single' || !value.from || value.to) return onChange({ from: day });
    onChange(day < value.from ? { from: day, to: value.from } : { from: value.from, to: day });
  }

  return (
    <div className={cn('calendar flex flex-col gap-3', isLarge ? 'w-full' : 'w-[300px] p-4', className)}>
      <div className="flex items-center justify-between">
        <IconButton
          icon="arrowLeft"
          iconSize={15}
          size="sm"
          label="Попередній місяць"
          onClick={() => setMonth(addMonths(month, -1))}
        />
        <span aria-live="polite" className={cn('font-semibold', isLarge ? 'text-18' : 'text-14')}>
          {monthTitle(month)}
        </span>
        <IconButton
          icon="arrowRight"
          iconSize={15}
          size="sm"
          label="Наступний місяць"
          onClick={() => setMonth(addMonths(month, 1))}
        />
      </div>
      <div className={cn('flex flex-col', isLarge ? 'gap-1.5' : 'gap-1')}>
        <div
          className={cn(
            'grid grid-cols-7 text-center font-medium text-ink-secondary',
            isLarge ? 'text-15 leading-[38px]' : 'text-11.5 leading-[26px]',
          )}
        >
          {WEEKDAYS.map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>
        {monthWeeks(month).map((week) => (
          <div key={week[0]} className="grid grid-cols-7">
            {week.map((day, index) => {
              const isEdge = day === from || day === to;
              const isInside = Boolean(from && to && from !== to && day >= from && day <= to);
              const isLocked = Boolean(max && day > max);
              const isMuted = isLocked || day.slice(0, 7) !== month.slice(0, 7);
              return (
                <span
                  key={day}
                  className={cn(
                    'flex justify-center',
                    isLarge ? 'h-11' : 'h-[34px]',
                    isInside && 'bg-accent-light',
                    isInside && (index === 0 || day === from) && 'rounded-l-[22px]',
                    isInside && (index === 6 || day === to) && 'rounded-r-[22px]',
                  )}
                >
                  <button
                    type="button"
                    disabled={isLocked}
                    aria-label={formatDate(day)}
                    aria-pressed={isEdge}
                    aria-current={day === now ? 'date' : undefined}
                    onClick={() => choose(day)}
                    className={cn(
                      'fill flex items-center justify-center rounded-full -outline-offset-2',
                      isLarge ? 'size-11 text-16' : 'size-[34px] text-13',
                      isEdge
                        ? 'bg-accent font-semibold text-white [--fill:theme(colors.accent.hover)]'
                        : 'font-medium [--fill:theme(colors.surface.switch)]',
                      isInside && !isEdge && '[--fill:theme(colors.white)]',
                      !isEdge && isMuted && 'text-ink-muted',
                      !isEdge && day === now && 'border border-accent font-semibold',
                    )}
                  >
                    {Number(day.slice(8))}
                  </button>
                </span>
              );
            })}
          </div>
        ))}
      </div>
      {mode === 'range' && !isLarge && (
        <p className="text-11.5 leading-[16px] text-ink-secondary">Перший клік: початок, другий: кінець</p>
      )}
      {!isLarge && (
        <Button variant="secondary" onClick={() => onChange({})}>
          {TEXT.reset}
        </Button>
      )}
    </div>
  );
}
