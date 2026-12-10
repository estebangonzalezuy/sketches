import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { DURATIONS, FRAME_MS, frameCurvesCss, frameDelay, onFrame, steppedEase } from "./frames";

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
