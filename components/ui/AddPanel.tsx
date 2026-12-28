import type { ReactNode } from 'react';
import { TEXT } from '@/config/texts';
import { BottomSheet } from './BottomSheet';
import { Button } from './Button';
import { Card } from './Card';

type AddPanelProps = {
  /** Heading and the button: «Додати категорію». */
  title: string;
  onSubmit: () => void;
  /** Bottom panel of a phone. */
  isSheetOpen: boolean;
  onSheetClose: () => void;
  children: ReactNode;
};

/** Short form next to a list: a card on a computer, a bottom panel on a phone. */
export function AddPanel({ title, onSubmit, isSheetOpen, onSheetClose, children }: AddPanelProps) {
  return (
    <>
      <Card isTight title={title} className="add-panel shrink-0 self-start lg:w-[300px] xxl:w-[360px] max-lg:hidden">
        <form
          noValidate
          className="flex flex-col gap-3.5"
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
          }}
        >
          {children}
          <Button type="submit" icon="plus">
            {title}
          </Button>
        </form>
      </Card>
      <BottomSheet
        isOpen={isSheetOpen}
        onClose={onSheetClose}
        title={title}
        actions={
          <>
            <Button variant="secondary" onClick={onSheetClose}>
              {TEXT.cancel}
            </Button>
            <Button onClick={onSubmit}>Додати</Button>
          </>
        }
      >
        {children}
      </BottomSheet>
    </>
  );
}
