import { Icon } from '@/components/icons/Icon';
import { cn } from '@/lib/cn';
import { FilePicker } from './FilePicker';

type UploadButtonsProps = {
  types: string[];
  /** «іконку: Гарантія», «фото 2» */
  what: string;
  onReplace: (file: File) => void;
  onRemove: () => void;
};

const BUTTON =
  'fill flex h-7 flex-1 items-center justify-center rounded-6 border border-line-field bg-white [--fill:theme(colors.surface.hover)]';

/** Two small buttons under a picture: replace and delete (computer). */
export function UploadButtons({ types, what, onReplace, onRemove }: UploadButtonsProps) {
  return (
    <div className="upload-buttons flex gap-1 max-lg:hidden">
      <FilePicker types={types} onPick={([file]) => onReplace(file)}>
        {(open) => (
          <button type="button" aria-label={`Замінити ${what}`} title="Замінити" onClick={open} className={BUTTON}>
            <Icon name="uploadPhoto" size={14} stroke={1.35} />
          </button>
        )}
      </FilePicker>
      <button
        type="button"
        aria-label={`Видалити ${what}`}
        title="Видалити"
        onClick={onRemove}
        className={cn(BUTTON, 'text-danger')}
      >
        <Icon name="trash" size={14} stroke={1.35} />
      </button>
    </div>
  );
}
