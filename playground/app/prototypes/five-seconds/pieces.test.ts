import { describe, expect, it } from "vitest";
import { LOOP } from "./data";
import { panel } from "./panel";
import { rosette } from "./rosette";
import { stripes } from "./stripes";

const END = LOOP - 1e-3;

describe("rosette", () => {
  it("starts and ends on an empty yellow frame", () => {
    expect(rosette(0).reveal.every((r) => r === 0)).toBe(true);
    const end = rosette(END);
    expect(end.iris).toBeGreaterThan(9); // the hole covers the frame
    expect(end.scale.slice(1).every((s) => s < 1e-3)).toBe(true);
  });

  it("holds between beats: between two turns nothing rotates", () => {
    expect(rosette(1.27).outer).toBeCloseTo(rosette(1.29).outer, 3);
  });

  it("rotates by whole segments, so the end of a run lines up with the start", () => {
    const segs = rosette(2.6).outer / (Math.PI / 6);
    expect(segs).toBeCloseTo(Math.round(segs), 6);
    expect(rosette(2.6).diamond).toBeCloseTo(Math.PI / 2, 6);
  });
});

describe("panel", () => {
  it("starts empty and ends with every module gone", () => {
    const s = panel(0);
    expect(s.rules).toEqual([0, 0]);
    expect(s.disc.rise).toBe(0);
    expect(panel(END).out.every((o) => o === 1)).toBe(true);
  });

  it("moves one module per beat before the accent", () => {
    const before = panel(1.49);
    const after = panel(1.7);
    expect(after.disc.turn).toBeCloseTo(before.disc.turn, 6);
    expect(after.bars.phase[0]).toBeGreaterThan(before.bars.phase[0]);
  });
});

describe("stripes", () => {
  it("starts and ends on the background", () => {
    expect(stripes(0).enter.every((e) => e === 0)).toBe(true);
    expect(stripes(END).squeeze).toBeCloseTo(1);
  });

  it("is still between beats and fast at the climax", () => {
    expect(Math.abs(stripes(0.95).speed)).toBeLessThan(0.05);
    expect(Math.abs(stripes(2.92).speed)).toBeGreaterThan(5);
  });
});
