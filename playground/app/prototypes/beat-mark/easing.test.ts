import { describe, expect, it } from "vitest";
import { inOutCubic, inOutQuint, outExpo, outQuart, quantize, tween } from "./easing";

describe("easing", () => {
  it.each([outExpo, outQuart, inOutCubic, inOutQuint])("starts at 0, ends at 1, never goes back", (ease) => {
    expect(ease(0)).toBeCloseTo(0);
    expect(ease(1)).toBeCloseTo(1);
    let prev = 0;
    for (let i = 1; i <= 100; i++) {
      const v = ease(i / 100);
      expect(v).toBeGreaterThanOrEqual(prev - 1e-9);
      expect(v).toBeLessThanOrEqual(1 + 1e-9); // no overshoot
      prev = v;
    }
  });

  it("outExpo is ~90% done at 7 of 17 frames, like the reference swap", () => {
    expect(outExpo(7 / 17)).toBeGreaterThan(0.9);
  });

  it("tween clamps before and after the move", () => {
    expect(tween(0, 1, 2, outQuart)).toBe(0);
    expect(tween(5, 1, 2, outQuart)).toBe(1);
    expect(tween(1, 1, 0, outQuart)).toBe(1);
  });

  it("quantize holds frames at low frame rates", () => {
    expect(quantize(0.09, 12)).toBeCloseTo(1 / 12);
    expect(quantize(0.05, 12)).toBe(0);
    expect(quantize(1, 60)).toBeCloseTo(1);
  });
});
