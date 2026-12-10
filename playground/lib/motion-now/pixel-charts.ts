import { createRng } from "./units";

/**
 * Pixel charts: answers drawn on a grid of cells, as on the Motion, Now chart sheets.
 * A grid holds a tone index per cell (-1 empty, INK for the ink centre line), row 0 at
 * the top. `runs` merges cells into horizontal strips for drawing.
 */
export type PixelGrid = { cols: number; rows: number; cells: number[] };
export type Run = { x: number; y: number; w: number; c: number };
export type Stack = { y: number; h: number; c: number };
export const INK = -2;

function blank(cols: number, rows: number): PixelGrid {
  return { cols, rows, cells: new Array(cols * rows).fill(-1) };
}

/** A smooth wobble around 1 across the width: three sines with seeded phases. */
function wobble(rng: () => number, cols: number, amount: number): number[] {
  const waves = Array.from({ length: 3 }, (_, j) => ({ f: 0.5 + rng() * (1.2 + j), p: rng() * Math.PI * 2, a: 1 / (j + 1) }));
  const norm = waves.reduce((s, w) => s + w.a, 0);
  return Array.from({ length: cols }, (_, x) => 1 + (amount * waves.reduce((s, w) => s + w.a * Math.sin((w.f * Math.PI * 2 * x) / cols + w.p), 0)) / norm);
}

/**
 * Stacked ridges (one answer allowed): answers are layers stacked from the bottom, in
 * option order, each with a wavy thickness whose area across the sheet is its share.
 */
export function ridges(pcts: number[], cols: number, rows: number, seed = 1, fill = 0.8): PixelGrid {
  const g = blank(cols, rows);
  const rng = createRng(seed);
  const total = pcts.reduce((a, b) => a + b, 0) || 1;
  const thick = pcts.map((p) => {
    const w = wobble(rng, cols, 0.75).map((v) => Math.max(0.12, v));
    const mean = w.reduce((a, b) => a + b, 0) / cols;
    return w.map((v) => ((v / mean) * p * fill * rows) / total);
  });
  for (let x = 0; x < cols; x++) {
    for (let y = 0; y < rows; y++) {
      const h = rows - y - 0.5;
      let top = 0;
      for (let k = 0; k < pcts.length; k++) {
        top += thick[k][x];
        if (h < top) {
          g.cells[y * cols + x] = k;
          break;
        }
      }
    }
  }
  return g;
}

/**
 * Stepped bars (ranges, 1–5 scales): one band of columns per answer, height by share
 * (the largest fills `fill` of the sheet), the top broken into uneven steps.
 */
export function bars(pcts: number[], cols: number, rows: number, seed = 1, fill = 0.85): PixelGrid {
  const g = blank(cols, rows);
  const rng = createRng(seed);
  const max = Math.max(1, ...pcts);
  const n = pcts.length;
  let x0 = 0;
  pcts.forEach((p, k) => {
    const w = Math.floor(cols / n) + (k < cols % n ? 1 : 0);
    const h = (p / max) * fill * rows;
    for (let i = 0; i < w; i++) {
      const edge = i === 0 || i === w - 1 ? -1 : 0;
      const jitter = Math.round((rng() - 0.5) * Math.min(4, h * 0.3)) + edge;
      const hh = p > 0 ? Math.max(1, Math.min(rows, Math.round(h + jitter))) : 0;
      for (let y = rows - hh; y < rows; y++) g.cells[y * cols + x0 + i] = k;
    }
    x0 += w;
  });
  return g;
}

/**
 * Mirrored wave (several answers allowed): answers side by side along the sheet, each a
 * burst mirrored around an ink centre line, its height by share, with spikes.
 */
export function wave(pcts: number[], cols: number, rows: number, seed = 1): PixelGrid {
  const g = blank(cols, rows);
  const rng = createRng(seed);
  const max = Math.max(1, ...pcts);
  const mid = Math.floor(rows / 2);
  const n = pcts.length;
  const w = wobble(rng, cols, 0.5);
  let x0 = 0;
  pcts.forEach((p, k) => {
    const segment = Math.floor(cols / n) + (k < cols % n ? 1 : 0);
    const amp = (p / max) * (mid - 1);
    for (let i = 0; i < segment; i++) {
      const x = x0 + i;
      const spike = rng() < 0.25 ? 1.15 + rng() * 0.3 : 0.7 + rng() * 0.3;
      const taper = Math.pow(Math.sin((Math.PI * (i + 0.5)) / segment), 0.35);
      const a = p > 0 ? Math.max(1, Math.min(mid - 1, Math.round(amp * (0.6 + 0.4 * w[x]) * spike * taper))) : 0;
      for (let y = mid - a; y <= mid + a; y++) g.cells[y * cols + x] = k;
      g.cells[mid * cols + x] = INK;
    }
    x0 += segment;
  });
  return g;
}

/** Horizontal strips of equal cells, for drawing with few rects. */
export function runs(g: PixelGrid): Run[] {
  const out: Run[] = [];
  for (let y = 0; y < g.rows; y++) {
    let x = 0;
    while (x < g.cols) {
      const c = g.cells[y * g.cols + x];
      let w = 1;
      while (x + w < g.cols && g.cells[y * g.cols + x + w] === c) w++;
      if (c !== -1) out.push({ x, y, w, c });
      x += w;
    }
  }
  return out;
}

/** Vertical strips per column, for growing a chart column by column. */
export function columns(g: PixelGrid): Stack[][] {
  return Array.from({ length: g.cols }, (_, x) => {
    const out: Stack[] = [];
    let y = 0;
    while (y < g.rows) {
      const c = g.cells[y * g.cols + x];
      let h = 1;
      while (y + h < g.rows && g.cells[(y + h) * g.cols + x] === c) h++;
      if (c !== -1) out.push({ y, h, c });
      y += h;
    }
    return out;
  });
}
