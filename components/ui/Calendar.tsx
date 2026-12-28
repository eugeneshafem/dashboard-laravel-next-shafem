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
  className?: string;
};

export function Calendar({ value, onChange, mode = 'range', max, className }: CalendarProps) {
  const [month, setMonth] = useState(value.to ?? value.from ?? today());
  const { from } = value;
  const to = value.to ?? from;
  const now = today();

  function choose(day: IsoDate) {
    if (mode === 'single' || !value.from || value.to) return onChange({ from: day });
    onChange(day < value.from ? { from: day, to: value.from } : { from: value.from, to: day });
  }

  return (
    <div className={cn('calendar flex w-[300px] flex-col gap-3 p-4', className)}>
      <div className="flex items-center justify-between">
        <IconButton
          icon="arrowLeft"
          iconSize={15}
          size="sm"
          label="Попередній місяць"
          onClick={() => setMonth(addMonths(month, -1))}
        />
        <span aria-live="polite" className="text-14 font-semibold">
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
      <div className="flex flex-col gap-1">
        <div className="grid grid-cols-7 text-center text-11.5 font-medium leading-[26px] text-ink-secondary">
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
                    'flex h-[34px] justify-center',
                    isInside && 'bg-accent-light',
                    isInside && (index === 0 || day === from) && 'rounded-l-[17px]',
                    isInside && (index === 6 || day === to) && 'rounded-r-[17px]',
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
                      'fill flex size-[34px] items-center justify-center rounded-full text-13 -outline-offset-2',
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
      {mode === 'range' && (
        <p className="text-11.5 leading-[16px] text-ink-secondary">Перший клік: початок, другий: кінець</p>
      )}
      <Button variant="secondary" onClick={() => onChange({})}>
        {TEXT.reset}
      </Button>
    </div>
  );
}
