import Link from 'next/link';
import { Icon } from '@/components/icons/Icon';
import { SETTINGS } from '@/config/settings';

/** Logo of the side menu. */
export function Brand() {
  return (
    <Link
      href="/orders"
      aria-label={`${SETTINGS.siteName}, на головну`}
      className="brand flex h-[62px] shrink-0 items-center gap-3 border-b border-nav-line px-4 -outline-offset-4 nav-narrow:justify-center nav-narrow:border-transparent nav-narrow:px-0"
    >
      <Icon name="logo" className="text-white" />
      <span className="flex flex-col nav-narrow:hidden">
        <span className="flex items-baseline gap-1.5">
          <span className="text-14 font-semibold leading-140 text-white">{SETTINGS.siteName}</span>
          <span className="text-11 font-medium leading-none text-nav-text">{SETTINGS.version}</span>
        </span>
        <span className="text-11 leading-[15px] text-nav-text">адмін-панель Next.js</span>
      </span>
    </Link>
  );
}
