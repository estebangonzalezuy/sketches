import type { Row } from "./tally";

/** The currencies the money questions offer (besides "Other"). */
export const CURRENCIES = ["EUR", "USD", "GBP"];

/** Euros per unit: reference rates used to put every answer in one currency (approximate, Dec 2026). */
export const EUR_PER: Record<string, number> = { EUR: 1, USD: 0.86, GBP: 1.15 };

/** A range as the export writes it, with its bounds: [export value, low, high (exclusive)]. */
export type Band = [string, number, number];

/** The currency most respondents picked in `column` (ties: the first in CURRENCIES). */
export function topCurrency(rows: Row[], column: string): string {
  const n = CURRENCIES.map((c) => rows.filter((r) => (r[column] ?? "").trim() === c).length);
  return CURRENCIES[n.indexOf(Math.max(...n))];
}

/** A typical amount for a range: its middle; open ends use a point a bit inside them. */
function middle([, low, high]: Band): number {
  if (low === 0) return high * 0.75;
  if (high === Infinity) return low * 1.15;
  return (low + high) / 2;
}

/**
 * Moves an answered range from one currency to another: converts the range's middle and
 * returns the range it lands in. "" when the currency has no rate or the range is unknown.
 */
export function convertBand(cell: string, from: string, to: string, bands: Band[]): string {
  const band = bands.find((b) => b[0] === cell);
  if (!band || !EUR_PER[from] || !EUR_PER[to]) return "";
  if (from === to) return cell;
  const v = (middle(band) * EUR_PER[from]) / EUR_PER[to];
  return (bands.find(([, lo, hi]) => v >= lo && v < hi) ?? bands[bands.length - 1])[0];
}

/** The line shown under a money question. */
export function moneyNote(to: string): string {
  const others = CURRENCIES.filter((c) => c !== to);
  const rates = others.map((c) => `1 ${c} = ${(EUR_PER[c] / EUR_PER[to]).toFixed(2)} ${to}`);
  return `In ${to}, the currency most people chose. Answers in ${others.join(" and ")} are converted (${rates.join(", ")}) by the middle of their range.`;
}
