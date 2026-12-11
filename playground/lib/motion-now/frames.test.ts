import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { DURATIONS, FRAME_MS, frameCurvesCss, frameDelay, onFrame, stepProgress, steppedEase } from "./frames";

describe("12 fps clock", () => {
  it("steps a transition into whole frames, holding the start and landing on 1", () => {
    const c = steppedEase(300);
    expect(c.startsWith("linear(0 0%, 0 25%,")).toBe(true);
    expect(c.endsWith("1 100%)")).toBe(true);
    expect(c.match(/%/g)).toHaveLength(4 * 2 + 1);
  });
  it("snaps time and delays to frames", () => {
    expect(onFrame(100)).toBeCloseTo(FRAME_MS);
    expect(onFrame(0.2, "s")).toBeCloseTo(1 / 12 * 2);
    expect(frameDelay(150)).toBeCloseTo(2 * FRAME_MS);
  });
  it("brand.css carries the generated curves", () => {
    const css = readFileSync(join(__dirname, "brand.css"), "utf8");
    expect(css).toContain(frameCurvesCss());
    for (const d of DURATIONS) expect(css).toContain(`--mn-f${d}:`);
  });
});

describe("stepProgress", () => {
  it("never goes below 0 when the frame time is a little before the start", () => {
    expect(stepProgress(-0.5, 1400)).toBe(0);
    expect(stepProgress(-20, 1400)).toBe(0);
  });
  it("steps at 12 fps and stops at 1", () => {
    expect(stepProgress(100, 1400)).toBeCloseTo(FRAME_MS / 1400, 6);
    expect(stepProgress(5000, 1400)).toBe(1);
  });
});
