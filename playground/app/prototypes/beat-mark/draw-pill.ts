/** Draws the band behind everything and the labeled pill. */
import { CanvasColors, fillOf, inkOn } from "./canvas-colors";
import { LABELS, PILL, ROW, TILE, VIEW } from "./data";
import type { Fonts } from "./draw-tile";
import type { BandState, PillState } from "./types";

const BAND_ALPHA = 0.24;
/** The band overshoots the frame on every side so camera zoom never shows its edges. */
const X0 = -VIEW;
const BW = VIEW * 3;
const Y0 = -VIEW * 0.15;
const BH = VIEW * 1.3;

export function drawBand(ctx: CanvasRenderingContext2D, b: BandState, c: CanvasColors) {
  const bottom = Y0 + BH * (1 - b.exit);
  ctx.save();
  ctx.globalAlpha = BAND_ALPHA;
  if (b.under !== null) {
    ctx.fillStyle = fillOf(b.under, c);
    ctx.fillRect(X0, Y0, BW, bottom - Y0);
  }
  const top = Y0 + BH * (1 - b.rise);
  if (bottom > top) {
    ctx.fillStyle = fillOf(b.color, c);
    ctx.fillRect(X0, top, BW, bottom - top);
  }
  ctx.restore();
}

function label(ctx: CanvasRenderingContext2D, p: PillState, text: string, dy: number, f: Fonts) {
  const x = p.x - p.w / 2 + PILL.pad + TILE.w * ROW.scale + PILL.gap;
  ctx.font = `500 ${PILL.font}px ${f.regular}`;
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, p.y + dy + 2);
}

export function drawPill(ctx: CanvasRenderingContext2D, p: PillState, c: CanvasColors, f: Fonts, blur: (px: number) => void) {
  const left = p.x - p.w / 2;
  const top = p.y - p.h / 2;
  const shape = () => {
    ctx.beginPath();
    ctx.roundRect(left, top, p.w, p.h, PILL.r);
  };
  ctx.save();
  // No clip to the outline here, or it would shave off the blur's soft edge mid-morph.
  blur(p.blur);
  if (p.rise < 1) {
    ctx.fillStyle = fillOf(p.under, c);
    shape();
    ctx.fill();
  }
  ctx.save();
  const m = p.blur * 3 + 4;
  ctx.beginPath();
  ctx.rect(left - m, top + (1 - p.rise) * p.h, p.w + 2 * m, p.h * p.rise + m);
  ctx.clip();
  ctx.fillStyle = fillOf(p.color, c);
  shape();
  ctx.fill();
  ctx.restore();
  shape();
  ctx.clip();

  // Label roll: the old label leaves through the top while the new one comes up from below.
  blur(p.blur + p.textBlur);
  const ink = inkOn(p.color, c);
  ctx.fillStyle = ink;
  const out = -p.out * p.h;
  if (p.prevLabel !== null && p.roll < 1) label(ctx, p, LABELS[p.prevLabel], -p.roll * p.h + out, f);
  label(ctx, p, LABELS[p.label], (1 - p.roll) * p.h + out, f);

  // Caret, pinned to the right edge.
  const cx = left + p.w - PILL.pad - PILL.caret / 2 + 4;
  ctx.beginPath();
  ctx.moveTo(cx - 8, p.y - 4 + out);
  ctx.lineTo(cx + 8, p.y - 4 + out);
  ctx.lineTo(cx, p.y + 6 + out);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
