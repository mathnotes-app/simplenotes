/** One-based inclusive ranges in document order. Reject partial or out-of-bounds input. */
export function pageSelection(input: string, count: number): number[] | null {
  if (!Number.isSafeInteger(count) || count < 1) return null;
  const selected = new Set<number>();
  for (const part of input.split(',')) {
    const match = /^\s*(\d+)\s*(?:[-–]\s*(\d+))?\s*$/.exec(part);
    if (!match) return null;
    const first = Number(match[1]);
    const last = Number(match[2] ?? first);
    if (first < 1 || last < first || last > count) return null;
    for (let page = first; page <= last; page++) selected.add(page - 1);
  }
  return [...selected].sort((a, b) => a - b);
}
