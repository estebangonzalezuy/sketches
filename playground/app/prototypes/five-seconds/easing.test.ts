import { describe, expect, it } from "vitest";
import { inOutCubic, inOutQuint, mod, outExpo, outQuart, pulse, quantize, steps, tween } from "./easing";

describe("easing", () => {
  it.each([outExpo, outQuart, inOutCubic, inOutQuint])("runs 0 → 1 without going back or overshooting", (ease) => {
    expect(ease(0)).toBeCloseTo(0);
    expect(ease(1)).toBeCloseTo(1);
    let prev = 0;
    for (let i = 1; i <= 100; i++) {
      const v = ease(i / 100);
      expect(v).toBeGreaterThanOrEqual(prev - 1e-9);
      expect(v).toBeLessThanOrEqual(1 + 1e-9);
      prev = v;
    }
  });

  it("tween clamps; steps counts whole and eased beats; pulse returns to 0", () => {
    expect(tween(0, 1, 2, outQuart)).toBe(0);
    expect(tween(9, 1, 2, outQuart)).toBe(1);
    expect(steps(10, [1, 2, 3], 0.3, outExpo)).toBeCloseTo(3);
    expect(steps(2.5, [1, 2, 3], 0.3, outExpo)).toBeCloseTo(2);
    expect(pulse(1.2, 1, 0.2, 0, 0.3)).toBeCloseTo(1, 1);
    expect(pulse(5, 1, 0.2, 0, 0.3)).toBeCloseTo(0);
  });

  it("quantize holds frames; mod wraps negatives", () => {
    expect(quantize(0.05, 12)).toBe(0);
    expect(quantize(0.09, 12)).toBeCloseTo(1 / 12);
    expect(mod(-1, 8)).toBe(7);
  });
});
