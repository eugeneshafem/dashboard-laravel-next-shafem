/** 26210 → «26 210 ₴» with non-breaking spaces. */
export function formatPrice(value: number): string {
  return `${String(value).replace(/\B(?=(\d{3})+$)/g, '\u00A0')}\u00A0₴`;
}
