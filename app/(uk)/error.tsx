'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { TEXT } from '@/config/texts';

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <EmptyState
      title={TEXT.errorTitle}
      text={TEXT.errorText}
      action={
        <Button variant="secondary" onClick={() => retry()}>
          {TEXT.errorRetry}
        </Button>
      }
    />
  );
}
