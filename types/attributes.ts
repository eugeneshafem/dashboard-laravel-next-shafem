import type { Translated } from './catalog';

/** list: one value from the list; multi: several values; bool: yes or no. */
export type AttributeType = 'list' | 'multi' | 'number' | 'text' | 'bool';
/** How the shop shows an option or a filter. */
export type OptionView = 'colors' | 'buttons' | 'select';

export type AttributeValue = { id: string; name: Translated; /** Hex colour of the circle. */ color?: string };

export type Attribute = {
  id: string;
  name: Translated;
  type: AttributeType;
  values: AttributeValue[];
  isActive: boolean;
  /** Where the shop shows it. */
  places: ('product' | 'card' | 'filters')[];
};

export type ProductOption = {
  id: string;
  name: Translated;
  view: OptionView;
  values: AttributeValue[];
  defaultValue?: string;
  isActive: boolean;
};
