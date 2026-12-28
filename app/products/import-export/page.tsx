import { SectionStub } from '@/components/sections/SectionStub';
import { menuMetadata } from '@/lib/menu';

export const metadata = menuMetadata('/products/import-export');

export default function ProductsImportExportPage() {
  return <SectionStub href="/products/import-export" />;
}
