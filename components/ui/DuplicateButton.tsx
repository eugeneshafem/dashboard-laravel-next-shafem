'use client';

import { IconButton } from './IconButton';
import { Tooltip } from './Tooltip';

type DuplicateButtonProps = {
  label?: string;
  /** Rows are selected: green frame. */
  isActive?: boolean;
  onClick: () => void;
};

/** Copies the selected rows or the opened record. */
export function DuplicateButton({ label = 'Дублювати вибрані', isActive, onClick }: DuplicateButtonProps) {
  return (
    <Tooltip text={label} placement="bottom">
      <IconButton
        icon="copy"
        label={label}
        title=""
        onClick={onClick}
        className={isActive ? '!border-accent' : undefined}
      />
    </Tooltip>
  );
}
