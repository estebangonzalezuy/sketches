import type { Cell, Share } from "./types";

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

/** Square size per rank in a waffle: the lead answer is a full square, the rest step down. */
export const WAFFLE_SIZES = [1, 0.7, 0.48, 0.32, 0.2, 0.12];
export const WAFFLE_SIDE = 10;

export type Waffle = { order: Share[]; cells: Cell[]; start: { x: number; y: number }[] };

/**
 * 10×10 waffle, one square per percent, answers in descending order, row by row.
 * `start` is a shuffled position for every square: the chart animates from that mixed
 * crowd into its groups.
 */
export function waffle(list: Share[], seed = 1): Waffle {
  const order = [...list].sort((a, b) => b.pct - a.pct);
  const cells: Cell[] = [];
  order.forEach((s, group) => {
    for (let i = 0; i < s.pct && cells.length < 100; i++) {
      const k = cells.length;
      cells.push({ x: k % WAFFLE_SIDE, y: Math.floor(k / WAFFLE_SIDE), size: WAFFLE_SIZES[group] ?? 0.1, group });
    }
  });
  const rng = createRng(seed);
  const slots = Array.from({ length: 100 }, (_, i) => i);
  for (let i = slots.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [slots[i], slots[j]] = [slots[j], slots[i]];
  }
  const start = cells.map((_, i) => ({ x: slots[i] % WAFFLE_SIDE, y: Math.floor(slots[i] / WAFFLE_SIDE) }));
  return { order, cells, start };
}

/** Columns: one square per percent, stacked `width` squares wide. */
export const COLUMN_WIDTH = 4;
export function columnRows(pct: number, width = COLUMN_WIDTH): number {
  return Math.ceil(pct / width);
}

/** Rows: one square per 2 %, at least one when the answer exists. */
export const ROW_UNIT = 2;
export function rowSquares(pct: number): number {
  if (pct <= 0) return 0;
  return Math.max(1, Math.round(pct / ROW_UNIT));
}

export type CoverSquare = { x: number; y: number; s: number; t: number };

/**
 * The cover's participants: `count` squares of 1–4 grid modules dropped on a cols×rows
 * blueprint. `t` (0–1) is when each one lands, so the grid fills from the bottom-left.
 */
export function coverSquares(count: number, cols: number, rows: number, seed = 7): CoverSquare[] {
  const rng = createRng(seed);
  const out: CoverSquare[] = [];
  for (let i = 0; i < count; i++) {
    const r = rng();
    const s = r < 0.62 ? 1 : r < 0.86 ? 2 : r < 0.96 ? 3 : 4;
    const x = Math.floor(rng() * Math.max(1, cols - s + 1));
    const y = Math.floor(rng() * Math.max(1, rows - s + 1));
    out.push({ x, y, s, t: 0 });
  }
  const key = (q: CoverSquare) => q.x / cols + (1 - q.y / rows) + rng() * 0.25;
  const sorted = out.map((q) => ({ q, k: key(q) })).sort((a, b) => a.k - b.k);
  return sorted.map(({ q }, i) => ({ ...q, t: count > 1 ? i / (count - 1) : 0 }));
}

/**
 * The stepped shape from the moodboard: concentric rounded squares quantised to a grid,
 * so a curve is drawn with squares. Returns the filled cells of an n×n grid, with the
 * ring each belongs to (0 = outer) for staggered drawing.
 */
export function steppedRings(n: number, rings: number, roundness = 3.2): { x: number; y: number; ring: number }[] {
  const c = (n - 1) / 2;
  const out: { x: number; y: number; ring: number }[] = [];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const dx = Math.abs(x - c) / (c + 0.5);
      const dy = Math.abs(y - c) / (c + 0.5);
      const d = Math.pow(Math.pow(dx, roundness) + Math.pow(dy, roundness), 1 / roundness);
      if (d >= 1) continue;
      const band = Math.floor((1 - d) * rings * 2);
      if (band % 2 === 0) out.push({ x, y, ring: band / 2 });
    }
  }
  return out;
}
