import type { Share } from "./types";

/** Seeded PRNG (mulberry32): the same data always draws the same picture. */
export function createRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Units are dots, all the same size; colour says which answer a dot gave. `tone` is the
 * option's index in the question, so an answer keeps its colour in every chart.
 */
export type Dot = { x: number; y: number; tone: number };

export const WAFFLE_SIDE = 10;

/**
 * 10×10 waffle, one dot per percent, answers grouped largest first, row by row. `start`
 * is a shuffled spot for every dot: the crowd mixes, then sorts itself by answer.
 */
export function waffle(list: Share[], seed = 1): { dots: Dot[]; start: { x: number; y: number }[] } {
  const order = list.map((s, tone) => ({ ...s, tone })).sort((a, b) => b.pct - a.pct);
  const dots: Dot[] = [];
  for (const s of order) {
    for (let i = 0; i < s.pct && dots.length < 100; i++) {
      const k = dots.length;
      dots.push({ x: k % WAFFLE_SIDE, y: Math.floor(k / WAFFLE_SIDE), tone: s.tone });
    }
  }
  const rng = createRng(seed);
  const slots = Array.from({ length: 100 }, (_, i) => i);
  for (let i = slots.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [slots[i], slots[j]] = [slots[j], slots[i]];
  }
  return { dots, start: dots.map((_, i) => ({ x: slots[i] % WAFFLE_SIDE, y: Math.floor(slots[i] / WAFFLE_SIDE) })) };
}

/** Columns: one dot per percent, stacked `width` wide. */
export const COLUMN_WIDTH = 4;
export function columnRows(pct: number, width = COLUMN_WIDTH): number {
  return Math.ceil(pct / width);
}

/** Rows: one dot per 2 %, at least one when the answer exists. */
export const ROW_UNIT = 2;
export function rowDots(pct: number): number {
  if (pct <= 0) return 0;
  return Math.max(1, Math.round(pct / ROW_UNIT));
}

/**
 * Splits `n` dots between answers in proportion to their shares (largest remainder), and
 * returns each dot's tone, grouped by answer in option order.
 */
export function tonesFor(list: Share[], n: number): number[] {
  const total = list.reduce((a, s) => a + s.pct, 0) || 1;
  const raw = list.map((s) => (s.pct / total) * n);
  const counts = raw.map(Math.floor);
  let left = n - counts.reduce((a, b) => a + b, 0);
  const order = raw.map((r, i) => [r - Math.floor(r), i] as const).sort((a, b) => b[0] - a[0]);
  for (const [, i] of order) {
    if (left-- <= 0) break;
    counts[i]++;
  }
  return counts.flatMap((c, tone) => Array.from({ length: c }, () => tone));
}

/**
 * Sunflower (phyllotaxis) positions for `n` dots in a 100×100 box: the flower the crowd
 * makes. Dot i sits at radius ∝ √i, turned by the golden angle. Rounded so server and
 * browser agree.
 */
export function sunflower(n: number, radius = 46): { x: number; y: number }[] {
  const golden = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: n }, (_, i) => {
    const r = radius * Math.sqrt((i + 0.5) / n);
    const a = i * golden;
    return { x: r2(50 + Math.cos(a) * r), y: r2(50 + Math.sin(a) * r) };
  });
}

/** Dot diameter that packs `n` sunflower dots of the given radius with a little air. */
export function sunflowerDot(n: number, radius = 46): number {
  return r2(radius * Math.sqrt(Math.PI / n) * 0.92);
}

/**
 * Colours sunflower dots by answer in sectors, like petals: dots are taken in order of
 * angle (from 12 o'clock, clockwise) and handed out by share. Returns a tone per dot, in
 * the dots' own order, and each dot's sweep position (0–1) for a staggered recolour.
 */
export function sectorTones(points: { x: number; y: number }[], list: Share[]): { tones: number[]; sweep: number[] } {
  const angle = (p: { x: number; y: number }) => (Math.atan2(p.y - 50, p.x - 50) + Math.PI * 2.5) % (Math.PI * 2);
  const order = points.map((p, i) => ({ i, a: angle(p) })).sort((a, b) => a.a - b.a);
  const byRank = tonesFor(list, points.length);
  const tones = new Array<number>(points.length);
  const sweep = new Array<number>(points.length);
  order.forEach(({ i }, rank) => {
    tones[i] = byRank[rank];
    sweep[i] = Math.round((rank / Math.max(1, points.length - 1)) * 100) / 100;
  });
  return { tones, sweep };
}
