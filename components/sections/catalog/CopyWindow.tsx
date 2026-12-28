import { useId } from 'react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { TEXT } from '@/config/texts';

type CopyWindowProps = {
  isOpen: boolean;
  onClose: () => void;
  onSkip: () => void;
  onSave: () => void;
  /** «версія товару», «версія бренду». */
  whose?: string;
};

/** Asks what to do with unsaved changes before the record is copied. */
export function CopyWindow({ isOpen, onClose, onSkip, onSave, whose = 'товару' }: CopyWindowProps) {
  const id = useId();
  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      labelledBy={id}
      className="copy-window m-auto w-[500px] max-w-[calc(100vw-32px)] rounded-14 bg-white text-ink shadow-pop backdrop:bg-overlay/50 open:animate-[fadeIn_200ms]"
    >
      <div className="flex flex-col gap-[18px] p-6 max-lg:px-[27px]">
        <h2 id={id} className="text-18 font-bold leading-[22px]">
          Зберегти зміни перед копіюванням?
        </h2>
        <p className="text-13 leading-[16px] text-ink-medium max-lg:text-14 max-lg:leading-[17px]">
          Якщо не зберегти, у копію потрапить остання збережена версія {whose}.
        </p>
        <div className="flex justify-end gap-2 max-lg:flex-col-reverse">
          <Button variant="secondary" onClick={onClose}>
            {TEXT.cancel}
          </Button>
          <Button variant="secondary" onClick={onSkip}>
            Не зберігати
          </Button>
          <Button onClick={onSave}>Зберегти й копіювати</Button>
        </div>
      </div>
    </Dialog>
  );
}
