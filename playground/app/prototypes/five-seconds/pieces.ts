/** The three pieces, by control value. */
import { drawPanel } from "./panel-draw";
import { drawRosette } from "./rosette-draw";
import { drawStripes } from "./stripes-draw";
import type { Piece } from "./types";

export const PIECE_DRAW: Record<string, Piece> = {
  rosette: { id: "rosette", draw: drawRosette, still: 2.0 },
  panel: { id: "panel", draw: drawPanel, still: 2.2 },
  stripes: { id: "stripes", draw: drawStripes, still: 2.0 },
};
