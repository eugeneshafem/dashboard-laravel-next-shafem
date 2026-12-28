import type { Option } from '@/components/ui/OptionList';
import type { AttributeType } from '@/types/attributes';

export const ATTRIBUTE_TYPES: Option<AttributeType>[] = [
  { value: 'list', label: 'Вибір зі списку', hint: 'Одне значення з готового списку' },
  { value: 'multi', label: 'Кілька значень', hint: 'Кілька значень зі списку' },
  { value: 'number', label: 'Число', hint: 'Можна дописати одиницю: 195 см' },
  { value: 'text', label: 'Текст', hint: 'Будь-який текст' },
  { value: 'bool', label: 'Так або ні', hint: 'Перемикач' },
];

export const typeLabel = (type: AttributeType) => ATTRIBUTE_TYPES.find(({ value }) => value === type)!.label;

/** Only these types have a list of ready values. */
export const hasValues = (type: AttributeType) => type === 'list' || type === 'multi';
