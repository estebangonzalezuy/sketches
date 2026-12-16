/** Construction lines, outline draw, fill, then the fast run of color swaps. */
import { CX, CY, DUR, GLYPHS, OUTLINE, T, TILE } from "./data";
import { inOutCubic, outExpo, outQuart, tween } from "./easing";
import { beat, tile } from "./beats";
import type { Scene } from "./types";

type Parts = Omit<Scene, "camera">;

const SWAP_SEQ = [1, 2, 3, 4, 5, 0];

export function introScene(t: number): Parts {
  // Guides are cut the moment the fill lands: a hard cut, no fade.
  const guides =
    t < T.fill
      ? {
          lines: [0, 1, 2, 3].map((i) => tween(t, T.guides + i * 0.08, 0.55, outExpo)),
          dots: [0, 1, 2, 3].map((i) => tween(t, T.dots + i * 0.07, 0.3, outQuart)),
        }
      : null;

  const base = tile(CX, CY, TILE.w, TILE.h, 1, 0, GLYPHS[0]);

  if (t < T.swaps[0]) {
    base.under = OUTLINE;
    base.rise = tween(t, T.fill, DUR.swap, outExpo);
    base.outline = tween(t, T.outline, 0.55, inOutCubic);
    base.word = tween(t, T.word, 0.45, inOutCubic);
  } else {
    const b = beat(t, T.swaps, SWAP_SEQ, 0, DUR.swap, outExpo);
    base.color = b.color;
    base.glyph = GLYPHS[b.color];
    base.under = b.under;
    base.underGlyph = GLYPHS[b.under];
    base.rise = b.rise;
  }

  return { guides, band: null, pill: null, tiles: [base] };
}
