// STUB: journal of imports and exports until the Laravel API is ready.
import type { ExchangeRecord } from '@/types/exchange';

export const EXCHANGE: ExchangeRecord[] = [
  {
    id: '4',
    date: '2026-12-26T14:32',
    file: 'tovary-gruden.xlsx',
    action: 'import',
    user: 'Shafem admin',
    isSuccess: true,
  },
  {
    id: '3',
    date: '2026-12-26T14:28',
    file: 'tovary-gruden-stare.xlsx',
    action: 'import',
    user: 'Shafem admin',
    isSuccess: false,
  },
  {
    id: '2',
    date: '2026-12-24T10:15',
    file: 'eksport-24-12.xlsx',
    action: 'export',
    user: 'Shafem admin',
    isSuccess: true,
  },
  { id: '1', date: '2026-12-18T16:48', file: 'zalyshky.xlsx', action: 'import', user: 'Shafem admin', isSuccess: true },
];
