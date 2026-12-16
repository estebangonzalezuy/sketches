/**
 * Stripes: two halves of barrel-warped stripes stepping in opposite directions on a
 * 0.42 s pulse, like a slot machine. Pure state at time t.
 */
import { inOutQuint, lerp, outExpo, steps, tween } from "./easing";

export const COLUMNS = 8;
export const BEATS = [0.6, 1.02, 1.44, 1.86, 2.28];
export const CLIMAX = 2.7;
export const COVER = 3.6;
export const SQUEEZE = 4.25;

export type StripesState = {
  /** Scroll in stripe widths (the top half moves by +scroll, the bottom by -scroll). */
  scroll: number;
  /** Scroll speed in stripes per second, for the motion smear. */
  speed: number;
  /** Barrel amount: the camera. */
  warp: number;
  /** Per stripe color slot: 0..1 entry (top drops in, bottom rises). */
  enter: number[];
  /** Where the halves meet; the bottom half grows up over the top. */
  split: number;
  /** 0..1 horizontal squeeze of everything into the center. */
  squeeze: number;
};

export function scrollAt(t: number): number {
  return steps(t, BEATS, 0.3, outExpo) + 3 * tween(t, CLIMAX, 0.45, inOutQuint);
}

export function stripes(t: number): StripesState {
  const h = 1 / 240;
  // A whip: the barrel starts strong and settles slowly; the climax kicks it again.
  const kick = t >= CLIMAX ? 0.4 * (1 - tween(t, CLIMAX, 1.0, outExpo)) : 0;
  return {
    scroll: scrollAt(t),
    speed: (scrollAt(t + h) - scrollAt(t - h)) / (2 * h),
    warp: lerp(0.55, 0.12, tween(t, 0, 1.2, outExpo)) + kick,
    enter: Array.from({ length: COLUMNS }, (_, j) => tween(t, j * 0.03, 0.35, outExpo)),
    split: lerp(500, 0, tween(t, COVER, 0.45, outExpo)),
    squeeze: tween(t, SQUEEZE, 0.55, inOutQuint),
  };
}
