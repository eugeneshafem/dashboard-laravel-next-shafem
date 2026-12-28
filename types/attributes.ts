import type { Translated } from './catalog';

/** How the shop shows an option or a filter. */
export type OptionView = 'colors' | 'buttons' | 'select';

export type AttributeValue = { id: string; name: Translated; /** Hex colour of the circle. */ color?: string };

export type Attribute = {
  id: string;
  name: Translated;
  values: AttributeValue[];
  isActive: boolean;
  /** Where the shop shows it. CLIENT: no cards of the catalogue. */
  places: ('product' | 'filters')[];
};

export type ProductOption = {
  id: string;
  name: Translated;
  view: OptionView;
  values: AttributeValue[];
  defaultValue?: string;
  isActive: boolean;
};
