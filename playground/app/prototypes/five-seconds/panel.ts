/**
 * Panel: four instrument modules on a 0.5 s pulse. Call and response: each beat moves one
 * module while the rest hold, the beats tighten, then all three hit together. Pure.
 */
import { inOutCubic, outExpo, outQuart, pulse, steps, tween } from "./easing";

export const BARS = 16;
export const LINES = 24;
export const DIGITS = 5;

export const DISC_BEATS = [1.0, 2.4, 3.3];
export const BAR_BEATS = [1.5, 2.75, 3.3];
export const BLIND_BEATS = [2.0, 3.05, 3.3];
export const ACCENT = 3.3;
export const OUT = 4.3;

export type PanelState = {
  rules: [number, number];
  labels: [number, number];
  /** 0..1 roll of "MODE 01" to "MODE 02". */
  mode: number;
  disc: { rise: number; turn: number; digits: number[] };
  bars: { grow: number[]; phase: number[] };
  blinds: { circle: number; draw: number[]; thick: number[] };
  /** Exit per module: 0 rules, 1 disc, 2 bars, 3 blinds. */
  out: number[];
  /** Pixel corners step at 12 fps while everything else runs at 60. */
  pixel: number;
};

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

export function panel(t: number): PanelState {
  return {
    rules: [tween(t, 0, 0.45, outExpo), tween(t, 0.08, 0.45, outExpo)],
    labels: [tween(t, 0.25, 0.35, inOutCubic), tween(t, 0.33, 0.35, inOutCubic)],
    mode: tween(t, ACCENT + 0.08, 0.35, inOutCubic),
    disc: {
      rise: tween(t, 0.15, 0.35, outExpo),
      turn: steps(t, DISC_BEATS, 0.3, outQuart),
      // Odometer: every digit rolls one place per disc beat, each a little after the last.
      digits: range(DIGITS).map((d) => steps(t, DISC_BEATS.map((b) => b + 0.04 * d), 0.3, inOutCubic)),
    },
    bars: {
      grow: range(BARS).map((i) => tween(t, 0.4 + i * 0.025, 0.4, outQuart)),
      // A wave crosses left to right: each bar takes the beat 25 ms after its neighbor.
      phase: range(BARS).map((i) => steps(t - i * 0.025, BAR_BEATS, 0.45, inOutCubic)),
    },
    blinds: {
      circle: tween(t, 0.55, 0.35, outExpo),
      draw: range(LINES).map((k) => tween(t, 0.5 + k * 0.02, 0.35, outExpo)),
      // The blinds close and reopen top to bottom.
      thick: range(LINES).map((k) => BLIND_BEATS.reduce((a, b) => a + pulse(t, b + k * 0.018, 0.18, 0.02, 0.3), 0)),
    },
    out: range(4).map((m) => tween(t, OUT + m * 0.06, 0.35, inOutCubic)),
    pixel: Math.floor(t * 12),
  };
}

/** Bar level 0..1 (green share) for bar i after `phase` quarter turns of the wave. */
export function barLevel(i: number, phase: number): number {
  return 0.5 + 0.4 * Math.sin(i * 0.42 - 0.9 + (phase * Math.PI) / 2);
}

export const COUNTER = [2, 4, 1, 4, 6];
