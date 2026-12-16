/**
 * The camera: a whip-zoom with motion blur that resolves on the first frames, then a very
 * long ease-out settle; a move in on the pill and back out; a slow push-in when the pill arrives. Pure.
 */
import { T } from "./data";
import { inOutCubic, lerp, outExpo, tween } from "./easing";
import type { CameraState } from "./types";

export const WHIP = { zoom: 1.35, blur: 18, settle: 1.1, sharpen: 0.3 };
export const PUSH = { zoom: 0.93, settle: 1.6 };
/** The camera moves in on the small pill and back out before the tile grows. */
export const CLOSE = { zoom: 1.45, in: 0.8, out: 0.7 };

export function camera(t: number): CameraState {
  let zoom = lerp(WHIP.zoom, 1, tween(t, 0, WHIP.settle, outExpo));
  const blur = lerp(WHIP.blur, 0, tween(t, 0, WHIP.sharpen, outExpo));
  if (t >= T.pill) zoom *= lerp(PUSH.zoom, 1, tween(t, T.pill, PUSH.settle, outExpo));
  const closeIn = tween(t, T.merge + 0.2, CLOSE.in, inOutCubic);
  const closeOut = tween(t, T.outro + 0.3, CLOSE.out, inOutCubic);
  zoom *= lerp(1, CLOSE.zoom, closeIn * (1 - closeOut));
  return { zoom, blur };
}
