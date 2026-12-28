'use client';

import type { Period, PeriodPreset } from '@/components/ui/PeriodFilter';
import { useUrlState } from './useUrlState';

const PRESETS: readonly PeriodPreset[] = ['today', '7', '30'];
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** The period filter in the address bar: ?period=7 or ?from=2026-12-08&to=2026-12-24. */
export function useUrlPeriod() {
  const { params, update } = useUrlState();
  const from = params.get('from') ?? '';
  const to = params.get('to') ?? '';
  const period: Period =
    DATE.test(from) && DATE.test(to)
      ? { from, to }
      : { preset: PRESETS.find((preset) => preset === params.get('period')) ?? '' };

  return {
    period,
    setPeriod: (next: Period) =>
      update('from' in next ? { ...next, period: null } : { period: next.preset, from: null, to: null }),
  };
}
