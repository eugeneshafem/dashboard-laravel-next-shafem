import { Suspense } from 'react';
import { ExchangeCards } from '@/components/sections/import/ExchangeCards';
import { ExchangeJournal } from '@/components/sections/import/ExchangeJournal';
import { PageHead } from '@/components/ui/PageHead';
import { UrlTabPanel } from '@/components/ui/UrlTabPanel';
import { UrlTabs } from '@/components/ui/Tabs';
import { getExchangeJournal } from '@/lib/api/exchange';
import { menuMetadata, pageCrumbs } from '@/lib/menu';

const HREF = '/products/import-export';
const TABS = [
  { value: '', label: 'Імпорт / Експорт' },
  { value: 'journal', label: 'Журнал' },
];

export const metadata = menuMetadata(HREF);

export default async function ImportExportPage() {
  const records = await getExchangeJournal();
  return (
    <>
      <PageHead isTight crumbs={pageCrumbs(HREF)} title="Імпорт / Експорт" />
      <Suspense>
        <UrlTabs isCompact param="tab" tabs={TABS} label="Розділ" />
        <UrlTabPanel
          param="tab"
          panels={[
            { value: '', content: <ExchangeCards /> },
            { value: 'journal', content: <ExchangeJournal records={records} /> },
          ]}
        />
      </Suspense>
    </>
  );
}
