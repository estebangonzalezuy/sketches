import { defineControls } from "@/components/controls";

export const SLUG = "five-seconds";

/** Every piece is exactly this long and its last frame matches its first. */
export const LOOP = 5;

/** Virtual canvas: every piece draws in a 1000×1000 square. */
export const VIEW = 1000;

export const PIECES = ["rosette", "panel", "stripes"] as const;

/** Palette slots, so pieces read as c[YELLOW] instead of magic numbers. */
export const YELLOW = 0;
export const NAVY = 1;
export const BLUE = 2;
export const GREEN = 3;
export const ORANGE = 4;
export const PINK = 5;
export const MIST = 6;
export const SKY = 7;

export const controls = defineControls({
  piece: { type: "select", label: "Piece", options: PIECES, default: "rosette", randomize: false },
  speed: { type: "number", label: "Speed", min: 0.1, max: 2, step: 0.05, default: 1, randomize: false },
  fps: { type: "select", label: "Frame rate", options: ["60", "30", "24", "12"], default: "60", randomize: false },
  c0: { type: "color", label: "Yellow", default: "#fff35c" },
  c1: { type: "color", label: "Navy", default: "#1d1a6b" },
  c2: { type: "color", label: "Blue", default: "#1f3bff" },
  c3: { type: "color", label: "Green", default: "#4caf3a" },
  c4: { type: "color", label: "Orange", default: "#ec6a45" },
  c5: { type: "color", label: "Pink", default: "#f09ae6" },
  c6: { type: "color", label: "Mist", default: "#dbe4ea" },
  c7: { type: "color", label: "Sky", default: "#6cc3ef" },
});
