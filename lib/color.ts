// Colour maths for the palette. h: 0–360, s and v: 0–1.
export type Hsv = { h: number; s: number; v: number };

/** «2f6fde», «#2F6FDE» → «#2F6FDE»; undefined when it is not a colour code. */
export function normalizeHex(text: string): string | undefined {
  const code = text.trim().replace(/^#/, '');
  return /^[\da-f]{6}$/i.test(code) ? `#${code.toUpperCase()}` : undefined;
}

export function hexToHsv(hex: string): Hsv {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const delta = max - Math.min(r, g, b);
  let h = 0;
  if (delta) {
    if (max === r) h = ((g - b) / delta + 6) % 6;
    else if (max === g) h = (b - r) / delta + 2;
    else h = (r - g) / delta + 4;
  }
  return { h: h * 60, s: max ? delta / max : 0, v: max };
}

export function hsvToHex({ h, s, v }: Hsv): string {
  const channel = (n: number) => {
    const k = (n + h / 60) % 6;
    const value = v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
    return Math.round(value * 255)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${channel(5)}${channel(3)}${channel(1)}`.toUpperCase();
}
