import { Card } from '@/components/ui/Card';
import { Toggle } from '@/components/ui/Toggle';

type StatusCardProps = {
  isActive: boolean;
  onActive: (isActive: boolean) => void;
  /** Attributes and options have no draft. */
  isDraft?: boolean;
  onDraft?: (isDraft: boolean) => void;
  className?: string;
};

/** «Статус» of a product, category, brand and other catalogue records. */
export function StatusCard({ isActive, onActive, isDraft = false, onDraft, className }: StatusCardProps) {
  return (
    <Card isTight title="Статус" className={className}>
      <Toggle
        isOn={isActive}
        onChange={onActive}
        label={isActive ? 'Увімкнено' : 'Вимкнено'}
        text={isActive ? 'Показується на сайті' : 'На сайті не показується'}
      />
      {onDraft && <Toggle isOn={isDraft} onChange={onDraft} label="Чернетка" text="Бачить лише адміністратор" />}
    </Card>
  );
}
