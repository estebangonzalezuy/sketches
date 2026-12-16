/** The stack steps out, collapses into a row of small tiles, then merges back into one. */
import { CX, CY, DUR, GLYPHS, ROW, STACK_STEP, T, TILE } from "./data";
import { inOutCubic, inOutQuint, lerp, outQuart, tween } from "./easing";
import { tile } from "./beats";
import type { Scene, TileState } from "./types";

type Parts = Omit<Scene, "camera">;

const N = GLYPHS.length;

/**
 * How many steps each card has moved, centered on 0. Card 0 (front) moves on every step,
 * card i only from step i on, the last card never: each step reveals one card behind.
 */
export function stackOffsets(t: number): number[] {
  const p = T.steps.map((s) => tween(t, s, DUR.step, outQuart));
  const disp = Array.from({ length: N }, (_, i) => p.slice(i).reduce((a, b) => a + b, 0));
  const mean = disp.reduce((a, b) => a + b, 0) / N;
  return disp.map((d) => d - mean);
}

/** Left-to-right slot in the row: the back card sits at the left, the front card at the right. */
export function rowX(i: number): number {
  const w = TILE.h * ROW.scale;
  return CX + (N - 1 - i - (N - 1) / 2) * (w + ROW.gap);
}

export function stackScene(t: number): Parts {
  const offsets = stackOffsets(t);
  // Overlapping action: shrink first, travel starts before the shrink ends, then square up.
  const s = lerp(1, ROW.scale, tween(t, T.collapse, DUR.scale, inOutCubic));
  const square = tween(t, T.collapse + 0.45, 0.4, inOutCubic);

  const frontTravel = tween(t, T.merge + 0.25, DUR.travel, inOutQuint);
  const frontX = lerp(rowX(0), CX, frontTravel);
  const widen = tween(t, T.merge + 0.2, 0.4, inOutCubic);

  const tiles: TileState[] = [];
  for (let i = N - 1; i >= 0; i--) {
    const travel = tween(t, T.collapse + 0.25 + (N - 1 - i) * 0.03, DUR.travel, inOutQuint);
    let x = lerp(CX + offsets[i] * STACK_STEP.x * s, rowX(i), travel);
    const y = lerp(CY + offsets[i] * STACK_STEP.y * s, CY, travel);
    let shape = square;
    if (i === 0) {
      x = lerp(x, frontX, frontTravel);
      shape = square * (1 - widen);
    } else {
      // Nearest cards join the front first; each slides in behind it and is gone.
      const join = tween(t, T.merge + (i - 1) * 0.06, 0.5, inOutQuint);
      if (join >= 1) continue;
      x = lerp(x, frontX, join);
    }
    const w = lerp(TILE.w, TILE.h, shape) * s;
    tiles.push(tile(x, y, w, TILE.h * s, s, i, GLYPHS[i]));
  }
  return { guides: null, band: null, pill: null, tiles };
}
