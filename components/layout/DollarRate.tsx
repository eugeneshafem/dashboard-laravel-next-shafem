import Link from 'next/link';
import { cn } from '@/lib/cn';

type DollarRateProps = {
  /** Price of a dollar in hryvnias: «45». */
  rate?: string;
  /** Closes the phone menu. */
  onNavigate?: () => void;
  className?: string;
};

/** CLIENT: rate of the dollar in the top bar, «$ ≈ 45». Opens the page where the rates are edited. */
export function DollarRate({ rate, onNavigate, className }: DollarRateProps) {
  if (!rate) return null;
  return (
    <Link
      href="/products/currency"
      title={`Курс долара: ${rate} ₴`}
      onClick={onNavigate}
      className={cn(
        'dollar-rate flex h-11 shrink-0 items-center whitespace-nowrap rounded-8 font-medium -outline-offset-2 transition-colors',
        className,
      )}
    >
      $ ≈ {rate}
    </Link>
  );
}
