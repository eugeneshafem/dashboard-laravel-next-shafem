import { SETTINGS } from '@/config/settings';

export type NavWidth = 'wide' | 'narrow';

/** Runs before the first paint, so the menu does not jump from one width to the other. */
export const NAV_SCRIPT = `try{var w=localStorage.getItem('${SETTINGS.navStorageKey}');if(w==='wide'||w==='narrow')document.documentElement.dataset.nav=w}catch(e){}`;

export function toggleNav() {
  const root = document.documentElement;
  const isWide = root.dataset.nav ? root.dataset.nav === 'wide' : window.innerWidth >= SETTINGS.breakpointNavWide;
  const next: NavWidth = isWide ? 'narrow' : 'wide';
  root.dataset.nav = next;
  try {
    localStorage.setItem(SETTINGS.navStorageKey, next);
  } catch {
    // Private mode: the choice lives until the page is reloaded.
  }
}
