import { describe, expect, it } from "vitest";
import { CX, CY, INK, OUTLINE, STILL_TIME, T, TILE } from "./data";
import { beat } from "./beats";
import { outExpo } from "./easing";
import { stackOffsets } from "./phase-stack";
import { scene } from "./timeline";

const widths = [100, 80, 110, 120, 120, 110];

describe("beat", () => {
  it("holds the start look before the first beat and slides each new look over the last", () => {
    expect(beat(0, [1, 2], [5, 6], 0, 0.3, outExpo)).toMatchObject({ color: 0, rise: 1 });
    expect(beat(2.05, [1, 2], [5, 6], 0, 0.3, outExpo)).toMatchObject({ color: 6, under: 5 });
    expect(beat(2.05, [1, 2], [5, 6], 0, 0.3, outExpo).rise).toBeLessThan(1);
  });
});

describe("scene", () => {
  it("draws the outline before the fill and cuts the guides when the fill lands", () => {
    const before = scene(T.fill - 0.01, widths);
    expect(before.guides).not.toBeNull();
    expect(before.tiles[0]).toMatchObject({ under: OUTLINE, rise: 0 });
    expect(scene(T.fill + 0.01, widths).guides).toBeNull();
  });

  it("keeps the finished stack centered", () => {
    const offsets = stackOffsets(STILL_TIME);
    expect(offsets.reduce((a, b) => a + b, 0)).toBeCloseTo(0);
    const s = scene(STILL_TIME, widths);
    expect(s.tiles).toHaveLength(6);
    const meanX = s.tiles.reduce((a, t) => a + t.x, 0) / s.tiles.length;
    expect(meanX).toBeCloseTo(CX);
  });

  it("merges the row into a single chip before the pill opens", () => {
    expect(scene(T.pill - 0.01, widths).tiles).toHaveLength(1);
    const s = scene(T.labels[0] - 0.1, widths);
    expect(s.pill).not.toBeNull();
    expect(s.tiles[0].color).toBe(INK);
  });

  it("ends on the full-size tile, centered, with the pill and band gone", () => {
    const s = scene(T.end - 0.01, widths);
    expect(s.pill).toBeNull();
    expect(s.band).toBeNull();
    expect(s.tiles[0]).toMatchObject({ x: CX, y: CY, w: TILE.w, h: TILE.h, color: 0, rise: 1 });
    expect(s.camera.zoom).toBeCloseTo(1, 2);
  });

  it("every frame of the loop is finite", () => {
    for (let t = 0; t < T.end; t += 1 / 60) {
      const s = scene(t, widths);
      for (const tile of s.tiles) for (const v of [tile.x, tile.y, tile.w, tile.h]) expect(Number.isFinite(v)).toBe(true);
    }
  });
});
