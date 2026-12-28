import type { PickerOption } from '@/components/ui/Picker';

/** Red basket at the end of a row: without a frame on a computer. */
export const ROW_TRASH = 'lg:!border-0 lg:!bg-transparent';

/** Names that are already in the form go to the end of the list. */
export const sortUsedLast = (options: PickerOption[]) => [
  ...options.filter(({ isUsed }) => !isUsed),
  ...options.filter(({ isUsed }) => isUsed),
];
