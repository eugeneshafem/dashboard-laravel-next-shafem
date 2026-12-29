import { cn } from '@/lib/cn';

type DollarRateProps = {
  /** Price of a dollar in hryvnias: «45». */
  rate?: string;
  className?: string;
};

/** CLIENT: rate of the dollar in the top bar, «$ ≈ 45». */
export function DollarRate({ rate, className }: DollarRateProps) {
  if (!rate) return null;
  return (
    <span
      title={`Курс долара: ${rate} ₴`}
      className={cn('dollar-rate shrink-0 whitespace-nowrap font-medium text-ink', className)}
    >
      $ ≈ {rate}
    </span>
  );
}
