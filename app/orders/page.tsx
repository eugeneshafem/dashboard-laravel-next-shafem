import { SectionStub } from '@/components/sections/SectionStub';
import { menuMetadata } from '@/lib/menu';

export const metadata = menuMetadata('/orders');

export default function OrdersPage() {
  return <SectionStub href="/orders" />;
}
