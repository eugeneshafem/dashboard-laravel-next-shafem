import { Suspense } from 'react';
import { SettingsEditor } from '@/components/sections/settings/SettingsEditor';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { getShopSettings } from '@/lib/api/settings';
import { menuMetadata } from '@/lib/menu';

export const metadata = menuMetadata('/settings');

export default async function SettingsPage() {
  return (
    <Suspense fallback={<TableSkeleton rows={8} />}>
      <SettingsEditor initialForm={await getShopSettings()} />
    </Suspense>
  );
}
