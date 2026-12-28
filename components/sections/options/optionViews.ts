import type { Option } from '@/components/ui/OptionList';
import type { OptionView } from '@/types/attributes';

export const OPTION_VIEWS: Option<OptionView>[] = [
  { value: 'colors', label: 'Кольорові кружечки' },
  { value: 'buttons', label: 'Кнопки' },
  { value: 'select', label: 'Список' },
];

export const viewLabel = (view: OptionView) => OPTION_VIEWS.find(({ value }) => value === view)!.label;
