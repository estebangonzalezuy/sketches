/**
 * Rosette: concentric rings on a 0.30 s pulse. Pure state of the piece at time t.
 * Elements, center out: 0 hole, 1 diamond, 2 disc, 3 inner ring, 4 outer polygon.
 */
import { inOutQuint, lerp, outExpo, outQuart, steps, tween } from "./easing";

const DEG = Math.PI / 180;

/** Build, center out, one element per beat with the gaps shrinking (accelerando). */
export const BUILD = [0, 0.3, 0.54, 0.73, 0.88];
/** Rotation beats on the 0.30 s pulse; the inner ring answers on the off-beat. */
export const TURNS = [1.0, 1.3, 1.6, 1.9, 2.2];
export const OFFBEAT = 0.15;

export type RosetteState = {
  zoom: number;
  reveal: number[];
  swap: number[];
  scale: number[];
  diamond: number;
  inner: number;
  outer: number;
  /** Scale of the center hole; it grows to swallow the frame at the end. */
  iris: number;
};

export function rosette(t: number): RosetteState {
  return {
    // Camera starts close and settles slowly while the rings build.
    zoom: lerp(1.15, 1, tween(t, 0, 1.3, outExpo)),
    reveal: BUILD.map((s) => tween(t, s, 0.28, outExpo)),
    // New colors sweep in from the outside in, 50 ms apart.
    swap: BUILD.map((_, i) => tween(t, 2.5 + (4 - i) * 0.05, 0.35, outExpo)),
    // Collapse: outside first, each overlapping the next.
    scale: BUILD.map((_, i) => (i === 0 ? 1 : 1 - tween(t, 3.85 + (4 - i) * 0.06, 0.6, inOutQuint))),
    outer: -30 * DEG * steps(t, TURNS, 0.25, outQuart),
    inner: 30 * DEG * steps(t, TURNS.map((b) => b + OFFBEAT), 0.25, outQuart),
    // Two 45° turns: diamond → square → diamond.
    diamond: 45 * DEG * steps(t, [TURNS[1], TURNS[3]], 0.25, outQuart),
    iris: lerp(1, 10, tween(t, 4.0, 0.65, inOutQuint)),
  };
}
