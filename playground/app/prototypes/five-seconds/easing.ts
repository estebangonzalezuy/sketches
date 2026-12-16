/** The four curves every piece uses, plus timing helpers. Pure. */
export type Ease = (x: number) => number;

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Cuts and wipes: top speed in the first frames, ~90% done after 40% of the time. */
export const outExpo: Ease = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
/** Steps: a firm start, softer landing. */
export const outQuart: Ease = (x) => 1 - Math.pow(1 - x, 4);
/** Scales and rolls. */
export const inOutCubic: Ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
/** Long travels: slow start, fast middle, long settle. */
export const inOutQuint: Ease = (x) =>
  x < 0.5 ? 16 * x * x * x * x * x : 1 - Math.pow(-2 * x + 2, 5) / 2;

/** Eased 0..1 progress of a move that starts at `start` and lasts `dur` seconds. */
export function tween(t: number, start: number, dur: number, ease: Ease): number {
  if (dur <= 0) return t >= start ? 1 : 0;
  return ease(clamp01((t - start) / dur));
}

/** How many steps of a beat run have happened: whole steps done plus the eased current one. */
export function steps(t: number, times: readonly number[], dur: number, ease: Ease): number {
  let n = 0;
  for (const s of times) n += tween(t, s, dur, ease);
  return n;
}

/** Up then back down: a close-and-open pulse that starts at `start`. */
export function pulse(t: number, start: number, up: number, hold: number, down: number): number {
  return tween(t, start, up, outExpo) - tween(t, start + up + hold, down, inOutCubic);
}

/** Snaps a time to a frame grid so lower frame rates hold frames like real footage. */
export function quantize(t: number, fps: number): number {
  return Math.floor(t * fps + 1e-6) / fps;
}

export const mod = (a: number, n: number) => ((a % n) + n) % n;
