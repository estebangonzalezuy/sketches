import type { Scene } from "./kv-paint";
import type { MotifKind } from "./kv-motif";
import { posterBlocks, toneBlocks } from "./poster-layout";
import { createRng } from "./units";

const MODULES = 10;

/**
 * One illustration: a 10×10 module sheet (one module of margin) cut into colour blocks
 * coloured by the answer shares, and one kv motif placed near the middle.
 */
export function scene(pcts: number[], seed: number, kind: MotifKind, size = 120): Scene {
  const rng = createRng(seed * 31 + 7);
  const blocks = posterBlocks(MODULES, MODULES, seed, 0.62);
  const tones = toneBlocks(blocks, pcts);
  const u = size / MODULES;
  return {
    size,
    modules: MODULES,
    blocks,
    tones,
    kind,
    cx: size / 2 + (rng() - 0.5) * u * 1.6,
    cy: size / 2 + (rng() - 0.5) * u * 1.6,
    R: size * (kind === "spiral" ? 0.36 : 0.33),
    rot: rng() * Math.PI * 2,
  };
}
