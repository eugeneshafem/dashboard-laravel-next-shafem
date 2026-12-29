import { CurrencyEditor } from '@/components/sections/currency/CurrencyEditor';
import { getCurrencies } from '@/lib/api/currencies';
import { menuMetadata } from '@/lib/menu';

export const metadata = menuMetadata('/products/currency');

export default async function CurrencyPage() {
  return <CurrencyEditor initialRows={await getCurrencies()} />;
}
