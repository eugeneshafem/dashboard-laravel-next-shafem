import type { OptionView } from './attributes';

/** range: slider «від і до»; check: one checkbox. */
export type FilterView = OptionView | 'range' | 'check';
export type FilterSource = 'base' | 'attribute' | 'option';

/** Filter of the shop catalogue. */
export type CatalogFilter = {
  id: string;
  name: string;
  source: FilterSource;
  view: FilterView;
  /** Ids of the categories. Empty: all of them. */
  categories: string[];
  isActive: boolean;
};
