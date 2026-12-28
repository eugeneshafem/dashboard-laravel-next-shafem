import { SectionStub } from '@/components/sections/SectionStub';
import { menuMetadata } from '@/lib/menu';

export const metadata = menuMetadata('/customers');

export default function CustomersPage() {
  return <SectionStub href="/customers" />;
}
