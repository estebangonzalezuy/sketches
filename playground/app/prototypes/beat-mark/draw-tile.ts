/** Draws one tile: its settled look, or the new look sliding up over the old one. */
import { CanvasColors, fillOf, inkOn } from "./canvas-colors";
import { OUTLINE, TILE, WORD } from "./data";
import { drawGlyph } from "./glyphs";
import type { ColorRef, TileState } from "./types";

export type Fonts = { bold: string; regular: string };

function look(ctx: CanvasRenderingContext2D, t: TileState, ref: ColorRef, glyph: number, c: CanvasColors, f: Fonts) {
  const s = t.scale;
  const left = t.x - t.w / 2;
  const top = t.y - t.h / 2;
  const r = TILE.r * s;
  ctx.font = `800 ${112 * s}px ${f.bold}`;
  ctx.textBaseline = "alphabetic";

  if (ref === OUTLINE) {
    // The stroke draws on around the perimeter; the word is revealed left to right.
    const len = 2 * (t.w + t.h);
    ctx.strokeStyle = c.foreground;
    ctx.lineWidth = 3 * s;
    ctx.setLineDash([len * t.outline, len]);
    ctx.beginPath();
    ctx.roundRect(left, top, t.w, t.h, r);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.save();
    ctx.beginPath();
    ctx.rect(left, top, t.w * t.word, t.h);
    ctx.clip();
    ctx.lineWidth = 2 * s;
    ctx.strokeText(WORD, left + 30 * s, top + t.h - 30 * s);
    ctx.restore();
    return;
  }

  const ink = inkOn(ref, c);
  ctx.fillStyle = fillOf(ref, c);
  ctx.beginPath();
  ctx.roundRect(left, top, t.w, t.h, r);
  ctx.fill();
  drawGlyph(ctx, glyph, left + 30 * s, top + 28 * s, 58 * s, ink);
  ctx.fillStyle = ink;
  ctx.fillText(WORD, left + 30 * s, top + TILE.h * s - 30 * s);
}

export function drawTile(ctx: CanvasRenderingContext2D, t: TileState, c: CanvasColors, f: Fonts) {
  const left = t.x - t.w / 2;
  const top = t.y - t.h / 2;
  ctx.save();
  // Everything is cropped by the tile, so a narrowing tile cuts its word instead of squashing it.
  ctx.beginPath();
  ctx.roundRect(left, top, t.w, t.h, TILE.r * t.scale);
  ctx.clip();
  if (t.rise < 1) look(ctx, t, t.under, t.underGlyph, c, f);
  if (t.rise > 0) {
    ctx.translate(0, (1 - t.rise) * t.h);
    look(ctx, t, t.color, t.glyph, c, f);
  }
  ctx.restore();
}
