'use client';

import { useEffect, useId, useState, type KeyboardEvent, type ReactNode, type ToggleEvent } from 'react';
import { cn } from '@/lib/cn';

export type TriggerProps = {
  popoverTarget: string;
  'aria-haspopup': 'listbox' | 'menu' | 'dialog';
  'aria-expanded': boolean;
};

type PopoverProps = {
  /** Draws the button. Its props must go to a native <button>. */
  trigger: (props: TriggerProps, isOpen: boolean) => ReactNode;
  children: ReactNode | ((close: () => void) => ReactNode);
  kind?: TriggerProps['aria-haspopup'];
  label?: string;
  placement?: 'bottom-start' | 'bottom-end' | 'right-start';
  gap?: number;
  /** The panel is at least as wide as the button. */
  matchWidth?: boolean;
  className?: string;
};

const EDGE = 8;

/** Moves focus between the items of a list with the arrow keys. */
function moveFocus(event: KeyboardEvent<HTMLElement>) {
  const keys = ['ArrowDown', 'ArrowUp', 'Home', 'End'];
  if (!keys.includes(event.key)) return;
  const items = [...event.currentTarget.querySelectorAll<HTMLElement>('[data-item]:not(:disabled)')];
  if (!items.length || !(event.target as HTMLElement).matches('[data-item]')) return;
  event.preventDefault();
  const index = items.indexOf(document.activeElement as HTMLElement);
  const next = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: items.length - 1 }[event.key]!;
  items[(next + items.length) % items.length].focus();
}

/** Panel above the page: closes on Escape and on a click outside, is not cut by a scrolling table. */
export function Popover({
  trigger,
  children,
  kind = 'listbox',
  label,
  placement = 'bottom-start',
  gap = 6,
  matchWidth,
  className,
}: PopoverProps) {
  const id = useId();
  const [isOpen, setIsOpen] = useState(false);

  function place() {
    const panel = document.getElementById(id);
    const button = document.querySelector<HTMLElement>(`[popovertarget="${id}"]`);
    if (!panel || !button) return;
    const box = button.getBoundingClientRect();
    if (matchWidth) panel.style.minWidth = `${box.width}px`;
    const { offsetWidth: width, offsetHeight: height } = panel;
    let left = placement === 'bottom-end' ? box.right - width : box.left;
    let top = box.bottom + gap;
    if (placement === 'right-start') {
      left = box.right + gap + width > window.innerWidth - EDGE ? box.left - gap - width : box.right + gap;
      top = box.top;
    } else if (top + height > window.innerHeight - EDGE && box.top - gap - height > EDGE) {
      top = box.top - gap - height;
    }
    panel.style.left = `${Math.max(EDGE, Math.min(left, window.innerWidth - width - EDGE))}px`;
    panel.style.top = `${Math.max(EDGE, Math.min(top, window.innerHeight - height - EDGE))}px`;
  }

  function handleToggle(event: ToggleEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return;
    const open = event.newState === 'open';
    setIsOpen(open);
    if (!open) return;
    place();
    const panel = event.currentTarget;
    const first = panel.querySelector<HTMLElement>('[aria-selected="true"]') ?? panel.querySelector('[data-item]');
    first?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (!isOpen) return;
    const panel = document.getElementById(id);
    const observer = new ResizeObserver(place);
    if (panel) observer.observe(panel);
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
    };
  });

  const close = () => document.getElementById(id)?.hidePopover();

  return (
    <>
      {trigger({ popoverTarget: id, 'aria-haspopup': kind, 'aria-expanded': isOpen }, isOpen)}
      <div
        id={id}
        popover="auto"
        role={kind}
        aria-label={label}
        onToggle={handleToggle}
        onKeyDown={moveFocus}
        className={cn(
          'popover fixed inset-auto m-0 max-h-[calc(100dvh-16px)] max-w-[calc(100vw-16px)] overflow-visible bg-transparent text-ink',
          !isOpen && 'opacity-0',
          className,
        )}
      >
        {typeof children === 'function' ? children(close) : children}
      </div>
    </>
  );
}
