import { describe, expect, it } from "vitest";
import raw from "./survey.json";
import { lead, parseSurvey, shares } from "./survey";
import { columnRows, rowSquares, waffle } from "./grid-layout";
import { flower, scallop } from "./flower-geometry";
import { posterBlocks } from "./poster-layout";
import { rosette } from "./rosette";

describe("shares", () => {
  it("single choice adds up to 100 with largest remainder", () => {
    const s = shares({ n: 3, options: [{ label: "a", value: 1 }, { label: "b", value: 1 }, { label: "c", value: 1 }] });
    expect(s.reduce((a, b) => a + b.pct, 0)).toBe(100);
  });
  it("multi choice rounds each option on its own", () => {
    const s = shares({ n: 10, multi: true, options: [{ label: "a", value: 7 }, { label: "b", value: 6 }] });
    expect(s.map((x) => x.pct)).toEqual([70, 60]);
  });
  it("lead picks the largest share", () => {
    expect(lead(shares({ n: 10, options: [{ label: "a", value: 2 }, { label: "b", value: 8 }] })).label).toBe("b");
  });
});

describe("survey.json", () => {
  it("validates", () => {
    expect(() => parseSurvey(raw)).not.toThrow();
  });
  it("rejects an unknown pair", () => {
    const bad = structuredClone(raw) as { chapters: { pair: string }[] };
    bad.chapters[0].pair = "blue";
    expect(() => parseSurvey(bad)).toThrow(/pair/);
  });
});

describe("layouts", () => {
  it("waffle has one square per percent, lead first and full size", () => {
    const w = waffle(shares({ n: 4, options: [{ label: "a", value: 1 }, { label: "b", value: 3 }] }));
    expect(w.cells).toHaveLength(100);
    expect(w.order[0].label).toBe("b");
    expect(w.cells[0].size).toBe(1);
    expect(w.start).toHaveLength(100);
  });
  it("columns and rows count squares", () => {
    expect(columnRows(30)).toBe(8);
    expect(rowSquares(1)).toBe(1);
    expect(rowSquares(0)).toBe(0);
    expect(rowSquares(83)).toBe(42);
  });
});

describe("steppedRings", () => {
  it("draws rings inside the grid, outer ring first", async () => {
    const { steppedRings } = await import("./grid-layout");
    const cells = steppedRings(16, 3);
    expect(cells.length).toBeGreaterThan(0);
    expect(cells.every((c) => c.x >= 0 && c.x < 16 && c.y >= 0 && c.y < 16)).toBe(true);
    expect(Math.min(...cells.map((c) => c.ring))).toBe(0);
  });
});

describe("poster graphics", () => {
  it("blocks tile the sheet inside the margin without overlap", () => {
    const blocks = posterBlocks(18, 24, 5);
    const area = blocks.reduce((a, b) => a + b.w * b.h, 0);
    expect(area).toBe(16 * 22);
    for (const b of blocks) {
      expect(b.x).toBeGreaterThanOrEqual(1);
      expect(b.x + b.w).toBeLessThanOrEqual(17);
      expect(b.y + b.h).toBeLessThanOrEqual(23);
    }
  });
  it("scallop closes and has one arc per bump", () => {
    const d = scallop(40, 12);
    expect(d.endsWith("Z")).toBe(true);
    expect(d.match(/A/g)).toHaveLength(12);
  });
  it("flower has a 7-circle cluster and a tick per square", () => {
    const f = flower();
    expect(f.cluster).toHaveLength(7);
    expect(f.ticks).toHaveLength(f.squares.length);
  });
  it("rosette petals stay inside the box", () => {
    for (const p of rosette().petals) {
      expect(p.x - p.r).toBeGreaterThanOrEqual(0);
      expect(p.x + p.r).toBeLessThanOrEqual(100);
    }
  });
});
