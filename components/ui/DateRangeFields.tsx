'use client';

import { useId, useState } from 'react';
import { Icon } from '@/components/icons/Icon';
import { SETTINGS } from '@/config/settings';
import { TEXT } from '@/config/texts';
import { cn } from '@/lib/cn';
import { formatDate, today, type IsoDate } from '@/lib/dates';
import { BottomSheet } from './BottomSheet';
import { Button } from './Button';
import { Calendar, type DateRange } from './Calendar';
import { Checkbox } from './Checkbox';
import { FIELD_BOX, FieldFrame } from './Field';
import { PANEL } from './OptionList';
import { Popover } from './Popover';

type Edge = 'from' | 'to';

type DateRangeFieldsProps = {
  value: DateRange;
  onChange: (value: DateRange) => void;
  /** Heading of the panel on a phone. */
  title: string;
  /** Texts of the empty fields. */
  placeholders?: Record<Edge, string>;
};

const LABELS = { from: 'Діє з', to: 'Діє до' };

/** Sets one end; the other one is dropped when the dates would go in the wrong order. */
function withEdge({ from, to }: DateRange, edge: Edge, day: IsoDate): DateRange {
  if (edge === 'from') return { from: day, to: to && to >= day ? to : undefined };
  return { from: from && from <= day ? from : undefined, to: day };
}

/** «Діє з» and «Діє до» with one calendar for both: the first click is the start, the second is the end. */
export function DateRangeFields({
  value,
  onChange,
  title,
  placeholders = { from: 'Відразу', to: 'Безстроково' },
}: DateRangeFieldsProps) {
  const id = useId();
  /** The first of the two clicks. */
  const [start, setStart] = useState<IsoDate>();
  const [sheetEdge, setSheetEdge] = useState<Edge>();
  const [draft, setDraft] = useState<DateRange>(value);

  function choose(next: DateRange, edge: Edge, apply: (range: DateRange) => void, onReady?: () => void) {
    if (next.from && !next.to) {
      setStart(next.from);
      apply(withEdge(value, edge, next.from));
      return;
    }
    setStart(undefined);
    apply(next);
    onReady?.();
  }

  return (
    <div className="date-range grid grid-cols-2 items-start gap-3.5 max-lg:gap-3">
      {(['from', 'to'] as const).map((edge) => (
        <FieldFrame
          key={edge}
          label={LABELS[edge]}
          htmlFor={`${id}-${edge}`}
          hint={
            <Checkbox
              checked={!value[edge]}
              onChange={() =>
                onChange(value[edge] ? { ...value, [edge]: undefined } : withEdge(value, edge, value.from ?? today()))
              }
              className="max-lg:gap-[7px]"
            >
              <span className="max-lg:text-12.5 max-lg:text-ink">Не встановлювати</span>
            </Checkbox>
          }
        >
          <Popover
            kind="dialog"
            label={title}
            trigger={(props, isOpen) => (
              <button
                {...props}
                id={`${id}-${edge}`}
                type="button"
                data-open={isOpen}
                onClick={(event) => {
                  setStart(undefined);
                  if (!window.matchMedia(`(max-width: ${SETTINGS.breakpointLg - 1}px)`).matches) return;
                  event.preventDefault();
                  setDraft(value);
                  setSheetEdge(edge);
                }}
                className={cn(FIELD_BOX, 'text-left text-13 max-lg:text-15')}
              >
                <span className={cn('min-w-0 grow truncate', !value[edge] && 'text-ink-secondary')}>
                  {value[edge] ? formatDate(value[edge]) : placeholders[edge]}
                </span>
                <Icon name="calendar" size={16} stroke={1.35} className="text-ink-secondary" />
              </button>
            )}
          >
            {(close) => (
              <div className={PANEL}>
                <Calendar
                  value={start ? { from: start } : value}
                  onChange={(next) => choose(next, edge, onChange, close)}
                />
              </div>
            )}
          </Popover>
        </FieldFrame>
      ))}
      <BottomSheet
        isOpen={sheetEdge !== undefined}
        onClose={() => setSheetEdge(undefined)}
        title={title}
        actions={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                onChange({});
                setSheetEdge(undefined);
              }}
            >
              {TEXT.reset}
            </Button>
            <Button
              onClick={() => {
                onChange(draft);
                setSheetEdge(undefined);
              }}
            >
              {TEXT.apply}
            </Button>
          </>
        }
      >
        <Calendar
          key={sheetEdge ?? 'closed'}
          size="lg"
          value={start ? { from: start } : draft}
          onChange={(next) => sheetEdge && choose(next, sheetEdge, setDraft)}
        />
      </BottomSheet>
    </div>
  );
}
