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
