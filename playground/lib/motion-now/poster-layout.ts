import { createRng } from "./units";

/**
 * The colour blocks behind a poster: the sheet (cols×rows modules, one module of margin)
 * cut into rectangles by random module lines, Mondrian-like. Each leaf is filled with
 * colour a or b, ink, or left as paper; some carry table hairlines. `t` (0–1) orders the
 * fill from the bottom-left.
 */
export type Block = { x: number; y: number; w: number; h: number; fill: "a" | "b" | "ink" | null; table: boolean; t: number };

export function posterBlocks(cols: number, rows: number, seed = 3, density = 0.55): Block[] {
  const rng = createRng(seed);
  const leaves: Omit<Block, "t">[] = [];
  const split = (x: number, y: number, w: number, h: number, depth: number) => {
    const canV = w >= 4;
    const canH = h >= 4;
    if ((!canV && !canH) || w * h <= 10 || (depth >= 3 && rng() < 0.35)) {
      const r = rng();
      const fill = r < density * 0.55 ? "a" : r < density ? "b" : r < density + 0.05 && w * h <= 4 ? "ink" : null;
      leaves.push({ x, y, w, h, fill, table: rng() < 0.28 });
      return;
    }
    const vertical = canV && (!canH || (w >= h ? rng() < 0.75 : rng() < 0.25));
    const side = vertical ? w : h;
    const cut = 2 + Math.floor(rng() * (side - 3));
    if (vertical) {
      split(x, y, cut, h, depth + 1);
      split(x + cut, y, w - cut, h, depth + 1);
    } else {
      split(x, y, w, cut, depth + 1);
      split(x, y + cut, w, h - cut, depth + 1);
    }
  };
  split(1, 1, cols - 2, rows - 2, 0);
  const key = (b: Omit<Block, "t">) => b.x / cols + (1 - (b.y + b.h) / rows);
  const order = [...leaves].sort((a, b) => key(a) - key(b));
  return order.map((b, i) => ({ ...b, t: order.length > 1 ? i / (order.length - 1) : 0 }));
}

/**
 * Colours a poster's filled blocks by a question's answers, in proportion to area: each
 * block (largest first) goes to the answer furthest below its share of the coloured area.
 * Returns the answer index (tone) per block, `null` for paper or ink blocks.
 */
export function toneBlocks(blocks: Block[], pcts: number[]): (number | null)[] {
  const filled = blocks.map((b, i) => ({ b, i })).filter(({ b }) => b.fill === "a" || b.fill === "b");
  const total = filled.reduce((a, { b }) => a + b.w * b.h, 0);
  const sum = pcts.reduce((a, b) => a + b, 0) || 1;
  const want = pcts.map((p) => (p / sum) * total);
  const got = pcts.map(() => 0);
  const out: (number | null)[] = blocks.map(() => null);
  for (const { b, i } of [...filled].sort((x, y) => y.b.w * y.b.h - x.b.w * x.b.h)) {
    let best = 0;
    for (let k = 1; k < want.length; k++) if (want[k] - got[k] > want[best] - got[best]) best = k;
    out[i] = best;
    got[best] += b.w * b.h;
  }
  return out;
}

/**
 * What a block becomes when pointed at: an empty block takes a colour, a painted one is
 * cleared (2 times in 5) or takes another colour. `r1`, `r2` are random numbers in [0, 1).
 */
export function repaint(current: number | null, tones: number, r1: number, r2: number): number | null {
  if (current === null) return Math.floor(r1 * tones);
  if (r1 < 0.4) return null;
  return (current + 1 + Math.floor(r2 * (tones - 1))) % tones;
}
