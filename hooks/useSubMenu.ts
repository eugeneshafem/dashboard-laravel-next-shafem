import { useState } from 'react';

/**
 * Nested menu list: open in the current section unless it is folded by default, a press opens or closes it.
 * A move to another section resets the choice, but a list opened by hand stays open when its page is chosen.
 */
export function useSubMenu(isCurrent: boolean, isFolded = false) {
  const [choice, setChoice] = useState<{ isOpen: boolean; isCurrent: boolean }>();
  const isKept = choice && (choice.isCurrent === isCurrent || (isCurrent && choice.isOpen));
  const isOpen = isKept ? choice.isOpen : isCurrent && !isFolded;
  return { isOpen, toggle: () => setChoice({ isOpen: !isOpen, isCurrent }) };
}
