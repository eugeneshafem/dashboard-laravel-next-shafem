/** 26210 → «26 210» with non-breaking spaces. */
export const formatNumber = (value: number) => String(value).replace(/\B(?=(\d{3})+$)/g, '\u00A0');

/** 26210 → «26 210 ₴» */
export const formatPrice = (value: number) => `${formatNumber(value)}\u00A0₴`;

/** Digits typed in a price field: «9 800» → 9800. */
export const parseNumber = (text: string) => Number(text.replace(/\D/g, '').slice(0, 9));

/** plural(2, ['замовлення', 'замовлення', 'замовлень']) → «2 замовлення» */
export function plural(count: number, [one, few, many]: readonly [string, string, string]): string {
  const tens = count % 100;
  const units = count % 10;
  const isTeen = tens > 10 && tens < 20;
  const word = !isTeen && units === 1 ? one : !isTeen && units > 1 && units < 5 ? few : many;
  return `${count}\u00A0${word}`;
}
