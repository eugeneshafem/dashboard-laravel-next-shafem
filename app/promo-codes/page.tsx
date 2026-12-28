import { SectionStub } from '@/components/sections/SectionStub';
import { menuMetadata } from '@/lib/menu';

export const metadata = menuMetadata('/promo-codes');

export default function PromoCodesPage() {
  return <SectionStub href="/promo-codes" />;
}
