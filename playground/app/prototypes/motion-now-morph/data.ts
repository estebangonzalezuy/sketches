/** The cover title: the first line stays, the second cycles through these words. */
export const FIRST_LINE = "Motion,";
export const WORDS = ["Now", "Moves", "Works", "Next"];

/** The tip into 3D eases on the "stack" curve picked in Motion, Now · Curves. */
export const MORPH_CURVE = [1, 0.03, 0, 0.98] as const;

/** Phase lengths in 12 fps frames. */
export const STEPS = {
  lead: 3, // caret alone before typing
  perLetter: 2,
  flat: 12,
  stagger: 2, // between letters tipping over
  turn: 9, // one letter's tip (0.75 s)
  hold: 20,
  rest: 8,
  perErase: 1,
  gap: 5,
};

/** Extrusion: back layers behind each tipped letter and their total depth (em). */
export const LAYERS = 12;
export const DEPTH = 0.45;
