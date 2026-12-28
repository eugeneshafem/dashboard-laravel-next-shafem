'use client';

import { Icon } from '@/components/icons/Icon';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toasts';

/** Subscribers as an Excel file. On a phone only the icon. */
export function ExportButton({ isIcon }: { isIcon?: boolean }) {
  const showToast = useToast();
  // STUB: only the message. BACKEND: download the file from the server.
  const download = () => showToast('Файл завантажено');

  return isIcon ? (
    <Button aria-label="Експорт" onClick={download} className="w-11 !px-0">
      <Icon name="downloadLine" size={20} stroke={1.575} />
    </Button>
  ) : (
    <Button icon="downloadLine" onClick={download}>
      Експорт
    </Button>
  );
}
