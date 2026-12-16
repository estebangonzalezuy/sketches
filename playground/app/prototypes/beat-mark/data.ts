import { defineControls } from "@/components/controls";

export const SLUG = "beat-mark";

export const controls = defineControls({
  speed: { type: "number", label: "Speed", min: 0.1, max: 2, step: 0.05, default: 1, randomize: false },
  fps: { type: "select", label: "Frame rate", options: ["60", "30", "24", "12"], default: "60", randomize: false },
  c0: { type: "color", label: "Base", default: "#7c5cff" },
  c1: { type: "color", label: "Color 2", default: "#ff6b3d" },
  c2: { type: "color", label: "Color 3", default: "#2ec4b6" },
  c3: { type: "color", label: "Color 4", default: "#ffd23f" },
  c4: { type: "color", label: "Color 5", default: "#ff8fab" },
  c5: { type: "color", label: "Color 6", default: "#3a86ff" },
});

export const INK = -2;
export const OUTLINE = -1;

/** Virtual canvas: everything is laid out in a 1000×1000 square. */
export const VIEW = 1000;
export const CX = 500;
export const CY = 500;

export const TILE = { w: 340, h: 230, r: 40 };
export const WORD = "kit";
/** Glyph per color slot; 0 (base) has none. */
export const GLYPHS = [0, 1, 2, 3, 4, 5];
export const LABELS = ["Base", "Blur", "Grain", "Shape", "Frame", "Curve"];

/** Where each stack step moves the cards in front of it. */
export const STACK_STEP = { x: 52, y: 46 };
export const ROW = { scale: 0.4, gap: 16 };
export const PILL = { pad: 14, gap: 22, caret: 34, r: 22, font: 44 };

/**
 * The beat sheet, in seconds at speed 1. Durations come from the reference clip at 60 fps:
 * a swap is 17 frames, a stack step 15, a label beat 57.
 */
export const T = {
  guides: 0.1,
  dots: 0.45,
  outline: 0.8,
  word: 1.15,
  fill: 1.72,
  swaps: [2.4, 2.75, 3.05, 3.35, 3.65, 4.1],
  steps: [4.7, 5.13, 5.48, 5.78, 6.01],
  collapse: 7.45,
  merge: 9.9,
  pill: 10.75,
  labels: [11.95, 12.9, 13.85, 14.8],
  outro: 15.95,
  grow: 17.25,
  end: 18.6,
};

export const DUR = {
  swap: 0.28,
  step: 0.26,
  scale: 0.4,
  travel: 0.55,
  roll: 0.45,
  grow: 0.55,
};

/** Shown under prefers-reduced-motion: the finished stack. */
export const STILL_TIME = 7.2;
