/** The last `count` days as "2026-12-29", oldest first, ending with `today`. */
export function lastDays(today: string, count: number) {
  const end = Date.parse(`${today}T00:00:00Z`);
  return Array.from({ length: count }, (_, index) =>
    new Date(end - (count - 1 - index) * 86_400_000).toISOString().slice(0, 10),
  );
}

/** A round number at or above `value` for the top of a chart: 1, 2, 4, 5 or 10 × 10ⁿ. */
export function niceMax(value: number) {
  if (value <= 0) return 100;
  const power = 10 ** Math.floor(Math.log10(value));
  return ([1, 2, 4, 5].find((step) => step * power >= value) ?? 10) * power;
}
