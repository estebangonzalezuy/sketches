/**
 * The animation as a pure function of time: scene(t) describes every tile, band and pill.
 * No state carries between frames, so any time can be drawn, scrubbed or tested.
 */
import { T } from "./data";
import { camera } from "./camera";
import { introScene } from "./phase-intro";
import { pillScene } from "./phase-pill";
import { stackScene } from "./phase-stack";
import type { Scene } from "./types";

/** Label widths are measured by the renderer (in virtual units) so the pill can fit them. */
export function scene(t: number, labelWidths: readonly number[]): Scene {
  const parts =
    t < T.steps[0] ? introScene(t) : t < T.pill ? stackScene(t) : pillScene(t, labelWidths);
  return { camera: camera(t), ...parts };
}
