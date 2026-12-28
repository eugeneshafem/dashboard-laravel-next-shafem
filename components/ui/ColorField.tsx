'use client';

import { useId, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { TEXT } from '@/config/texts';
import { hexToHsv, hsvToHex, normalizeHex, type Hsv } from '@/lib/color';
import { cn } from '@/lib/cn';
import { BottomSheet } from './BottomSheet';
import { Button } from './Button';
import { FIELD_BOX, FIELD_TEXT, FieldFrame } from './Field';
import { PANEL } from './OptionList';
import { Popover } from './Popover';

type ColorValue = { value: string; onChange: (value: string) => void };

function Swatch({ color }: { color: string }) {
  return <span className="size-6 shrink-0 rounded-5 border border-line-field" style={{ backgroundColor: color }} />;
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const HUES = `linear-gradient(to right, ${[0, 60, 120, 180, 240, 300, 360].map((h) => `hsl(${h} 100% 50%)`).join(', ')})`;
const KNOB =
  '[&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[3px] [&::-webkit-slider-thumb]:border-solid [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow-tab [&::-moz-range-thumb]:size-2.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[3px] [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-transparent';

/** Square of shades, line of hues and the colour code. */
function ColorPalette({ value, onChange }: ColorValue) {
  const id = useId();
  // The hue is kept here: grey and white do not have one of their own.
  const [hsv, setHsv] = useState<Hsv>(() => hexToHsv(value));
  const [code, setCode] = useState(value);

  function pick(next: Partial<Hsv>) {
    const merged = { ...hsv, ...next };
    const hex = hsvToHex(merged);
    setHsv(merged);
    setCode(hex);
    onChange(hex);
  }

  function handlePointer(event: PointerEvent<HTMLDivElement>) {
    if (event.type === 'pointerdown') event.currentTarget.setPointerCapture(event.pointerId);
    else if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const box = event.currentTarget.getBoundingClientRect();
    pick({ s: clamp((event.clientX - box.left) / box.width), v: 1 - clamp((event.clientY - box.top) / box.height) });
  }

  function handleKey(event: KeyboardEvent) {
    const step = { ArrowLeft: [-0.02, 0], ArrowRight: [0.02, 0], ArrowUp: [0, 0.02], ArrowDown: [0, -0.02] }[event.key];
    if (!step) return;
    event.preventDefault();
    pick({ s: clamp(hsv.s + step[0]), v: clamp(hsv.v + step[1]) });
  }

  return (
    <div className="color-palette flex flex-col gap-3">
      <div
        role="slider"
        tabIndex={0}
        aria-label="Насиченість і яскравість"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(hsv.s * 100)}
        aria-valuetext={hsvToHex(hsv)}
        onPointerDown={handlePointer}
        onPointerMove={handlePointer}
        onKeyDown={handleKey}
        className="relative h-[150px] cursor-crosshair touch-none rounded-8 max-lg:h-[200px]"
        style={{
          background: `linear-gradient(to top, black, transparent), linear-gradient(to right, white, transparent), hsl(${hsv.h} 100% 50%)`,
        }}
      >
        <span
          className="pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-tab"
          style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%` }}
        />
      </div>
      <input
        type="range"
        aria-label="Відтінок"
        min={0}
        max={359}
        value={Math.round(hsv.h)}
        onChange={(event) => pick({ h: Number(event.target.value) })}
        className={cn('block h-4 w-full cursor-pointer appearance-none rounded-8', KNOB)}
        style={{ background: HUES }}
      />
      <FieldFrame label="Код кольору" htmlFor={id}>
        <span className={cn(FIELD_BOX, '!px-2.5')} data-invalid={!normalizeHex(code)}>
          <Swatch color={value} />
          <input
            id={id}
            value={code}
            maxLength={7}
            autoComplete="off"
            onChange={(event) => {
              setCode(event.target.value);
              const hex = normalizeHex(event.target.value);
              if (!hex) return;
              setHsv(hexToHsv(hex));
              onChange(hex);
            }}
            onBlur={() => setCode(value)}
            className={FIELD_TEXT}
          />
        </span>
      </FieldFrame>
    </div>
  );
}

/** Colour with a palette: a list under the field on a computer, the bottom panel on a phone. */
export function ColorField({ label, value, onChange }: ColorValue & { label: string }) {
  const [draft, setDraft] = useState<string>();
  const look = cn(FIELD_BOX, '!px-2.5 text-left text-13 max-lg:!px-[13px] max-lg:text-15');
  const content = (
    <>
      <Swatch color={value} />
      {value}
    </>
  );

  return (
    <FieldFrame label={label} className="color-field">
      <div className="max-lg:hidden">
        <Popover
          kind="dialog"
          label={label}
          trigger={(props, isOpen) => (
            <button {...props} type="button" aria-label={`${label}: ${value}`} data-open={isOpen} className={look}>
              {content}
            </button>
          )}
        >
          <div className={cn(PANEL, 'w-[276px] !rounded-12 p-3.5')}>
            <ColorPalette value={value} onChange={onChange} />
          </div>
        </Popover>
      </div>
      <button
        type="button"
        aria-label={`${label}: ${value}`}
        aria-haspopup="dialog"
        onClick={() => setDraft(value)}
        className={cn(look, 'lg:hidden')}
      >
        {content}
      </button>
      <BottomSheet
        isOpen={draft !== undefined}
        onClose={() => setDraft(undefined)}
        title={label}
        actions={
          <>
            <Button variant="secondary" onClick={() => setDraft(undefined)}>
              {TEXT.cancel}
            </Button>
            <Button
              onClick={() => {
                if (draft) onChange(draft);
                setDraft(undefined);
              }}
            >
              Готово
            </Button>
          </>
        }
      >
        {draft !== undefined && <ColorPalette value={draft} onChange={setDraft} />}
      </BottomSheet>
    </FieldFrame>
  );
}
