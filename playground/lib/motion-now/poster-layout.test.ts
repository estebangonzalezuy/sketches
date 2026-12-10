import { describe, expect, it } from "vitest";
import { repaint } from "./poster-layout";

describe("repaint", () => {
  it("paints an empty block", () => {
    expect(repaint(null, 7, 0.5, 0)).toBe(3);
  });
  it("clears a painted block 2 times in 5", () => {
    expect(repaint(2, 7, 0.1, 0)).toBeNull();
  });
  it("otherwise changes to a different colour", () => {
    for (let r = 0; r < 1; r += 0.05) {
      const next = repaint(2, 7, 0.9, r);
      expect(next).not.toBe(2);
      expect(next).toBeGreaterThanOrEqual(0);
      expect(next).toBeLessThan(7);
    }
  });
});
