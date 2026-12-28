import { useState } from 'react';

/** Nested menu list: open in the current section, a press opens or closes it. A move to another section resets the choice. */
export function useSubMenu(isCurrent: boolean) {
  const [choice, setChoice] = useState<{ isOpen: boolean; isCurrent: boolean }>();
  const isOpen = choice?.isCurrent === isCurrent ? choice.isOpen : isCurrent;
  return { isOpen, toggle: () => setChoice({ isOpen: !isOpen, isCurrent }) };
}
