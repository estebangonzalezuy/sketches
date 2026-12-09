import { describe, expect, it } from "vitest";
import raw from "./survey.json";
import { lead, parseSurvey, shares } from "./survey";
import { columnRows, rowDots, sunflower, tonesFor, waffle } from "./units";
import { pixelFlower } from "./pixel-flower";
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

describe("unit layouts", () => {
  it("waffle has one dot per percent, largest answer first, tone = option index", () => {
    const w = waffle(shares({ n: 4, options: [{ label: "a", value: 1 }, { label: "b", value: 3 }] }));
    expect(w.dots).toHaveLength(100);
    expect(w.dots[0].tone).toBe(1);
    expect(w.dots[99].tone).toBe(0);
    expect(w.start).toHaveLength(100);
  });
  it("columns and rows count dots", () => {
    expect(columnRows(30)).toBe(8);
    expect(rowDots(1)).toBe(1);
    expect(rowDots(0)).toBe(0);
    expect(rowDots(83)).toBe(42);
  });
  it("tonesFor splits n dots by share", () => {
    const t = tonesFor(shares({ n: 10, options: [{ label: "a", value: 7 }, { label: "b", value: 3 }] }), 124);
    expect(t).toHaveLength(124);
    expect(t.filter((x) => x === 0)).toHaveLength(87);
  });
  it("sunflower stays in the box", () => {
    for (const p of sunflower(124)) {
      expect(p.x).toBeGreaterThan(0);
      expect(p.x).toBeLessThan(100);
    }
  });
  it("pixel flower has every part", () => {
    const kinds = new Set(pixelFlower().map((c) => c.kind));
    expect([...kinds].sort()).toEqual(["core", "edge", "ring", "tick"]);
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

describe("toneBlocks", () => {
  it("gives the biggest answer the most coloured area", async () => {
    const { posterBlocks, toneBlocks } = await import("./poster-layout");
    const blocks = posterBlocks(32, 18, 4);
    const tones = toneBlocks(blocks, [60, 30, 10]);
    const area = [0, 0, 0];
    blocks.forEach((b, i) => {
      if (tones[i] !== null) area[tones[i] as number] += b.w * b.h;
    });
    expect(area[0]).toBeGreaterThan(area[1]);
    expect(area[1]).toBeGreaterThanOrEqual(area[2]);
  });
});

describe("sectorTones", () => {
  it("hands out sunflower dots by share, in angular sectors", async () => {
    const { sectorTones, sunflower } = await import("./units");
    const pts = sunflower(124);
    const { tones, sweep } = sectorTones(pts, shares({ n: 4, options: [{ label: "a", value: 1 }, { label: "b", value: 3 }] }));
    expect(tones.filter((t) => t === 1)).toHaveLength(93);
    expect(Math.min(...sweep)).toBe(0);
    expect(Math.max(...sweep)).toBe(1);
  });
});
