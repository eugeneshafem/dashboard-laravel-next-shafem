import type { Metadata } from 'next';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHead } from '@/components/ui/PageHead';
import { TEXT } from '@/config/texts';

export const metadata: Metadata = { title: TEXT.notFoundTitle };

export default function NotFound() {
  return (
    <>
      <PageHead crumbs={[{ title: '404' }]} title={TEXT.notFoundTitle} />
      <EmptyState
        title="404"
        text={TEXT.notFoundText}
        action={
          <Button href="/orders" variant="secondary">
            {TEXT.notFoundLink}
          </Button>
        }
      />
    </>
  );
}
