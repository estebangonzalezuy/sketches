import { describe, expect, it } from "vitest";
import { cycleLength, frameAt, phases, startFrame } from "./morph-timeline";
import { transformAt, poseOf } from "./pose";

const WORDS = ["Now", "Next"];

describe("morph timeline", () => {
  it("opens on the first word typed out and flat", () => {
    const f = frameAt(startFrame(WORDS), WORDS);
    expect(f).toMatchObject({ word: "Now", shown: 3 });
    expect(f.morph).toEqual([0, 0, 0]);
  });

  it("types one letter every two frames after the lead", () => {
    expect(frameAt(0, WORDS).shown).toBe(0);
    expect(frameAt(3, WORDS).shown).toBe(1);
    expect(frameAt(5, WORDS).shown).toBe(2);
    expect(frameAt(7, WORDS).caret).toBe(true);
  });

  it("tips every letter fully during the hold, with no caret", () => {
    const p = phases(3);
    const f = frameAt(p.type + p.flat + p.tipIn + 1, WORDS);
    expect(f.morph).toEqual([1, 1, 1]);
    expect(f.caret).toBe(false);
  });

  it("staggers the tip: the first letter leads", () => {
    const p = phases(3);
    const m = frameAt(p.type + p.flat + 4, WORDS).morph;
    expect(m[0]).toBeGreaterThan(m[2]);
  });

  it("moves on to the next word and loops", () => {
    const first = cycleLength(["Now"]);
    expect(frameAt(first + 20, WORDS).word).toBe("Next");
    expect(frameAt(cycleLength(WORDS) + startFrame(WORDS), WORDS).shown).toBe(3);
  });

  it("keeps a flat letter untransformed", () => {
    expect(transformAt(poseOf("Now", 0), 0)).toBe("perspective(3em) translate(0em, 0em) rotateX(0deg) rotateY(0deg) rotateZ(0deg) scale(1)");
  });
});
