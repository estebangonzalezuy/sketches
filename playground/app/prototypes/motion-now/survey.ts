import type { ChartKind, PairName, Question, Share, Survey } from "./types";

const PAIRS: PairName[] = ["cream", "lilac", "maroon", "neon", "orange", "forest", "yellow"];
const CHARTS: ChartKind[] = ["waffle", "rows", "columns"];

/** Validates the survey JSON so a bad swap fails loudly instead of drawing nonsense. */
export function parseSurvey(raw: unknown): Survey {
  const s = raw as Survey;
  if (!s?.meta || !Array.isArray(s.chapters)) throw new Error("survey: needs meta and chapters");
  for (const k of ["respondents", "countries", "squareValue"] as const) {
    if (!(s.meta[k] > 0)) throw new Error(`survey: meta.${k} must be a positive number`);
  }
  const ids = new Set<string>();
  for (const ch of s.chapters) {
    if (!PAIRS.includes(ch.pair)) throw new Error(`survey: chapter ${ch.id} has unknown pair "${ch.pair}"`);
    for (const q of ch.questions) {
      if (ids.has(q.id)) throw new Error(`survey: duplicate question id ${q.id}`);
      ids.add(q.id);
      if (!CHARTS.includes(q.chart)) throw new Error(`survey: ${q.id} has unknown chart "${q.chart}"`);
      if (!(q.n > 0)) throw new Error(`survey: ${q.id} needs n > 0`);
      if (!q.options?.length) throw new Error(`survey: ${q.id} has no options`);
      const total = q.options.reduce((a, o) => a + o.value, 0);
      if (!q.multi && total > q.n) throw new Error(`survey: ${q.id} answers (${total}) exceed n (${q.n})`);
      if (q.chart === "waffle" && q.options.length > 6) throw new Error(`survey: ${q.id} waffle takes at most 6 options`);
    }
  }
  return s;
}

/**
 * Whole percentages of n. Single-choice questions use largest remainder, so they add up to
 * exactly 100 when every respondent answered; multi-choice ones round each option alone.
 */
export function shares(q: Pick<Question, "n" | "options" | "multi">): Share[] {
  const raw = q.options.map((o) => (o.value / q.n) * 100);
  if (q.multi) return q.options.map((o, i) => ({ ...o, pct: Math.round(raw[i]) }));
  const floor = raw.map(Math.floor);
  const target = Math.round(raw.reduce((a, b) => a + b, 0));
  let left = target - floor.reduce((a, b) => a + b, 0);
  const order = raw.map((r, i) => [r - Math.floor(r), i] as const).sort((a, b) => b[0] - a[0]);
  for (const [, i] of order) {
    if (left <= 0) break;
    floor[i]++;
    left--;
  }
  return q.options.map((o, i) => ({ ...o, pct: floor[i] }));
}

/** The option with the largest share: the number set big on each card. */
export function lead(list: Share[]): Share {
  return list.reduce((a, b) => (b.pct > a.pct ? b : a));
}

export function formatNumber(n: number): string {
  return Math.round(n).toLocaleString("en-US");
}
