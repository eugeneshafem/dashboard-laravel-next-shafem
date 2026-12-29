import { Suspense } from 'react';
import { PromoCodesTable } from '@/components/sections/promo-codes/PromoCodesTable';
import { Button } from '@/components/ui/Button';
import { PageHead } from '@/components/ui/PageHead';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { getPromoCodes } from '@/lib/api/promo-codes';
import { menuMetadata, pageCrumbs } from '@/lib/menu';

export const metadata = menuMetadata('/promo-codes');

export default async function PromoCodesPage() {
  const codes = await getPromoCodes();
  return (
    <>
      <PageHead
        isTight
        crumbs={pageCrumbs('/promo-codes')}
        title="Промокоди"
        actions={
          <Button href="/promo-codes/new" icon="plus">
            Додати промокод
          </Button>
        }
      />
      <Suspense fallback={<TableSkeleton rows={8} />}>
        <PromoCodesTable initialCodes={codes} />
      </Suspense>
    </>
  );
}
