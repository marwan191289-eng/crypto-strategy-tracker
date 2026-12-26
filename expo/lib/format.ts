// A left-to-right mark keeps a sign and its number together inside right-to-left text.
const LRM = "\u200E";

/** A price as people read it: 61,240 or 1,668.50. */
export function price(value: number): string {
  const fixed = value >= 10000 ? Math.round(value).toString() : value.toFixed(2);
  const [whole, cents] = fixed.split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return cents ? `${grouped}.${cents}` : grouped;
}

/** A signed percent with a true minus sign: +0.78% or −4.34%. */
export function signedPct(value: number, digits = 2): string {
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  return `${LRM}${sign}${Math.abs(value).toFixed(digits)}%${LRM}`;
}

/** An unsigned percent: 4.34%. */
export function pct(value: number, digits = 2): string {
  return `${LRM}${Math.abs(value).toFixed(digits)}%${LRM}`;
}

/** A UTC day from seconds, with the language's month names: 29 Nov 2026. */
export function day(seconds: number, months: readonly string[]): string {
  const d = new Date(seconds * 1000);
  return `${d.getUTCDate()} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/** A local clock time from a date: 14:05. */
export function clock(date: Date): string {
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}
