import { describe, expect, it } from "vitest";
import { bezierEase, cssBezier, curvesFile, formatCurves } from "./bezier";

describe("bezierEase", () => {
  it("starts at 0 and ends at 1", () => {
    const e = bezierEase([0.76, 0, 0.24, 1]);
    expect(e(0)).toBe(0);
    expect(e(1)).toBe(1);
  });
  it("is the identity for a straight line", () => {
    const e = bezierEase([0.25, 0.25, 0.75, 0.75]);
    for (const x of [0.1, 0.3, 0.5, 0.9]) expect(e(x)).toBeCloseTo(x, 4);
  });
  it("is symmetric for a symmetric ease in-out", () => {
    const e = bezierEase([0.76, 0, 0.24, 1]);
    expect(e(0.5)).toBeCloseTo(0.5, 4);
    expect(e(0.2) + e(0.8)).toBeCloseTo(1, 4);
    expect(e(0.2)).toBeLessThan(0.1);
  });
  it("can overshoot when a control point leaves the box", () => {
    const e = bezierEase([0.3, 0, 0.6, 1.6]);
    expect(Math.max(...[0.6, 0.7, 0.8, 0.9].map(e))).toBeGreaterThan(1);
  });
});

describe("export", () => {
  it("rounds to two decimals", () => {
    expect(cssBezier([0.761, 0, 0.2449, 1])).toBe("cubic-bezier(0.76, 0, 0.24, 1)");
    const f = curvesFile({
      chart: { bezier: [0.761, 0, 0.24, 1], seconds: 0.833 },
      stack: { bezier: [0.7, 0, 0.3, 1], seconds: 0.75 },
      scroll: { bezier: [0.7, 0, 0.3, 1], seconds: 0.75 },
      wave: { bezier: [0.7, 0, 0.3, 1], seconds: 1.33 },
    });
    expect(f.chart).toEqual({ bezier: [0.76, 0, 0.24, 1], seconds: 0.83 });
    expect(JSON.parse(formatCurves(f))).toEqual(f);
  });
});
