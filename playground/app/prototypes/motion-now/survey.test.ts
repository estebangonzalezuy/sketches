import { describe, expect, it } from "vitest";
import raw from "./survey.json";
import { lead, parseSurvey, shares } from "./survey";
import { columnRows, coverSquares, rowSquares, waffle } from "./grid-layout";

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
  it("cover squares stay on the grid and are ordered by landing time", () => {
    const sq = coverSquares(50, 20, 12);
    for (const q of sq) {
      expect(q.x + q.s).toBeLessThanOrEqual(20);
      expect(q.y + q.s).toBeLessThanOrEqual(12);
    }
    expect(sq[0].t).toBe(0);
    expect(sq[49].t).toBe(1);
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
