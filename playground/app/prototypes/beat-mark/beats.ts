/** Shared building blocks for the phases. Pure. */
import { tween, type Ease } from "./easing";
import type { ColorRef, TileState } from "./types";

/**
 * A run of beats: at times[k] the look changes to seq[k], sliding up over the previous one.
 * Before the first beat the look is `start`, fully settled.
 */
export function beat(
  t: number,
  times: readonly number[],
  seq: readonly ColorRef[],
  start: ColorRef,
  dur: number,
  ease: Ease,
  delay = 0,
) {
  let k = -1;
  for (let i = 0; i < times.length; i++) if (t >= times[i] + delay) k = i;
  if (k < 0) return { k, color: start, under: start, rise: 1 };
  return {
    k,
    color: seq[k],
    under: k > 0 ? seq[k - 1] : start,
    rise: tween(t, times[k] + delay, dur, ease),
  };
}

export function tile(x: number, y: number, w: number, h: number, scale: number, color: ColorRef, glyph: number): TileState {
  return { x, y, w, h, scale, color, glyph, under: color, underGlyph: glyph, rise: 1, outline: 1, word: 1 };
}
