// Joins classes, skipping empty ones: cn('header', isFixed && 'header__fixed')
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}
