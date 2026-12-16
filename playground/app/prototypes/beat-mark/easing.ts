/** Easing curves measured off the reference clip, plus the tween helper. Pure. */
export type Ease = (x: number) => number;

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Swaps and wipes: top speed in the first frames, ~90% done after 40% of the time. */
export const outExpo: Ease = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
/** Stack steps: a firm start with a softer landing than expo. */
export const outQuart: Ease = (x) => 1 - Math.pow(1 - x, 4);
/** Label rolls, scale changes, the final grow. */
export const inOutCubic: Ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
/** Long travels (collapse into the row, merge): slow start, fast middle, long settle. */
export const inOutQuint: Ease = (x) =>
  x < 0.5 ? 16 * x * x * x * x * x : 1 - Math.pow(-2 * x + 2, 5) / 2;

/** Eased 0..1 progress of a move that starts at `start` and lasts `dur` seconds. */
export function tween(t: number, start: number, dur: number, ease: Ease): number {
  if (dur <= 0) return t >= start ? 1 : 0;
  return ease(clamp01((t - start) / dur));
}

/** Snaps a time to a frame grid so lower frame rates hold frames like real footage. */
export function quantize(t: number, fps: number): number {
  return Math.floor(t * fps + 1e-6) / fps;
}
