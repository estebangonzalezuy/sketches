/**
 * The header's second word, frame by frame (12 fps): typed with a caret, its letters tip
 * over into 3D one after another, hold, fall flat again, get deleted, and the next word
 * is typed. Pure: frame number in, what to draw out.
 */
import { bezier } from "./ease";
import { MORPH_CURVE, STEPS } from "./data";

export type MorphFrame = {
  word: string;
  /** Letters on screen (typing and deleting). */
  shown: number;
  caret: boolean;
  /** How far each shown letter has tipped into 3D, 0 flat to 1. */
  morph: number[];
};

const ease = bezier(MORPH_CURVE);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Frames per phase for a word of `n` letters, in order. */
export function phases(n: number) {
  const s = STEPS;
  const turn = (n - 1) * s.stagger + s.turn;
  return {
    type: s.lead + n * s.perLetter,
    flat: s.flat,
    tipIn: turn,
    hold: s.hold,
    tipOut: turn,
    rest: s.rest,
    erase: n * s.perErase,
    gap: s.gap,
  };
}

export const wordLength = (n: number) => Object.values(phases(n)).reduce((a, b) => a + b, 0);
export const cycleLength = (words: string[]) => words.reduce((a, w) => a + wordLength(w.length), 0);

/** Frame 0 is the first word fully typed and flat, so the page opens on a readable title. */
export const startFrame = (words: string[]) => phases(words[0].length).type;

export function frameAt(frame: number, words: string[]): MorphFrame {
  let f = ((frame % cycleLength(words)) + cycleLength(words)) % cycleLength(words);
  let i = 0;
  while (f >= wordLength(words[i].length)) f -= wordLength(words[i++].length);
  const word = words[i];
  const n = word.length;
  const p = phases(n);
  const flat = Array<number>(n).fill(0);
  const blink = Math.floor(f / 6) % 2 === 0;

  if (f < p.type) {
    const shown = Math.min(n, Math.max(0, Math.floor((f - STEPS.lead) / STEPS.perLetter) + 1));
    return { word, shown, caret: true, morph: flat };
  }
  f -= p.type;
  if (f < p.flat) return { word, shown: n, caret: blink, morph: flat };
  f -= p.flat;
  const tip = (t: number) => Array.from({ length: n }, (_, k) => ease(clamp01((t - k * STEPS.stagger) / STEPS.turn)));
  if (f < p.tipIn) return { word, shown: n, caret: false, morph: tip(f) };
  f -= p.tipIn;
  if (f < p.hold) return { word, shown: n, caret: false, morph: Array<number>(n).fill(1) };
  f -= p.hold;
  if (f < p.tipOut) return { word, shown: n, caret: false, morph: tip(f).map((m) => 1 - m) };
  f -= p.tipOut;
  if (f < p.rest) return { word, shown: n, caret: blink, morph: flat };
  f -= p.rest;
  if (f < p.erase) return { word, shown: n - Math.floor(f / STEPS.perErase) - 1, caret: true, morph: flat };
  return { word, shown: 0, caret: blink, morph: flat };
}
