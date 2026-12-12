export function hexToHsv(color: string) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16) / 255);
  const v = Math.max(r, g, b);
  const delta = v - Math.min(r, g, b);
  const sector = !delta ? 0 : v === r ? (g - b) / delta
    : v === g ? 2 + (b - r) / delta : 4 + (r - g) / delta;
  return { h: (sector + 6) % 6, s: v ? delta / v : 0, v };
}

export function hsvToHex({ h, s, v }: ReturnType<typeof hexToHsv>) {
  const channels = [5, 3, 1].map(offset => {
    const k = (h + offset) % 6;
    const channel = v * (1 - s * Math.max(0, Math.min(k, 4 - k, 1)));
    return Math.round(channel * 255).toString(16).padStart(2, '0');
  });
  return '#' + channels.join('').toUpperCase();
}
