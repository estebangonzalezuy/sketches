import { describe, expect, it } from "vitest";
import raw from "./survey.json";
import { lead, parseSurvey, shares } from "./survey";
import { sunflower, tonesFor } from "./units";
import { bars, INK, ridges, runs, wave } from "./pixel-charts";
import { flower as kvFlower, spiral as kvSpiral } from "./kv-motif";
import { strokesOf, timeline } from "./kv-outline";
import { flower, scallop } from "./flower-geometry";
import { posterBlocks } from "./poster-layout";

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

describe("pixel charts", () => {
  const count = (cells: number[], k: number) => cells.filter((c) => c === k).length;
  it("ridges give each answer area by its share", () => {
    const g = ridges([60, 30, 10], 36, 26, 3);
    const a = [0, 1, 2].map((k) => count(g.cells, k));
    const sum = a[0] + a[1] + a[2];
    expect(Math.abs(a[0] / sum - 0.6)).toBeLessThan(0.05);
    expect(Math.abs(a[2] / sum - 0.1)).toBeLessThan(0.05);
  });
  it("bars rank by height and stay on the sheet", () => {
    const g = bars([10, 40, 20], 36, 26, 2);
    expect(g.cells).toHaveLength(36 * 26);
    expect(count(g.cells, 1)).toBeGreaterThan(count(g.cells, 2));
    expect(count(g.cells, 2)).toBeGreaterThan(count(g.cells, 0));
  });
  it("wave mirrors around an ink line", () => {
    const g = wave([50, 20], 36, 26, 1);
    expect(count(g.cells, INK)).toBe(36);
    expect(count(g.cells, 0)).toBeGreaterThan(count(g.cells, 1));
  });
  it("runs cover every painted cell once", () => {
    const g = ridges([50, 50], 20, 10);
    const painted = g.cells.filter((c) => c !== -1).length;
    expect(runs(g).reduce((a, r) => a + r.w, 0)).toBe(painted);
  });
});

describe("kv construct", () => {
  it("spiral opens into rings of discs with ticks and a centre", () => {
    const shapes = kvSpiral(60, 60, 40, 1, 0);
    expect(shapes.filter((s) => s.k === "circle")).toHaveLength(4 * 9 + 1);
    expect(shapes.filter((s) => s.k === "bar")).toHaveLength(9);
    expect(kvSpiral(60, 60, 40, 0, 0)).toHaveLength(0);
  });
  it("flower has petals, ticks, disc and seven dots", () => {
    const shapes = kvFlower(60, 60, 40, 1, 0, 0, 12);
    expect(shapes.filter((s) => s.k === "ellipse")).toHaveLength(12);
    expect(shapes.filter((s) => s.k === "circle")).toHaveLength(8);
  });
  it("outlines carry four anchors per ellipse and the timeline ends after the motif", () => {
    const st = strokesOf(kvFlower(60, 60, 40, 1, 0));
    expect(st[0].anchors).toHaveLength(4);
    const tl = timeline(5);
    expect(tl.starts).toHaveLength(6);
    expect(tl.total).toBeGreaterThan(tl.starts[5]);
  });
});
