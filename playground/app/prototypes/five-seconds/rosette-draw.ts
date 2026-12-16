/** Paints the rosette. Every element is revealed and recolored by a clockwise sweep from 12 o'clock. */
import { BLUE, GREEN, MIST, NAVY, ORANGE, PINK, VIEW, YELLOW } from "./data";
import { rosette } from "./rosette";
import type { Palette } from "./types";

const C = VIEW / 2;
const SEG = Math.PI / 6;

type Look = { diamond: number; disc: number; inner: [number, number]; outer: [number, number] };
const A: Look = { diamond: MIST, disc: GREEN, inner: [BLUE, NAVY], outer: [NAVY, ORANGE] };
const B: Look = { diamond: PINK, disc: ORANGE, inner: [GREEN, NAVY], outer: [BLUE, MIST] };

function sweep(ctx: CanvasRenderingContext2D, p: number) {
  ctx.beginPath();
  if (p >= 1) return ctx.rect(-VIEW, -VIEW, VIEW * 3, VIEW * 3);
  ctx.moveTo(C, C);
  ctx.arc(C, C, VIEW, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p);
  ctx.closePath();
}

/** Twelve fan segments; even ones on the cardinal directions. Straight outer edge = polygon. */
function fan(ctx: CanvasRenderingContext2D, r: number, rot: number, colors: [number, number], p: Palette, polygon: boolean) {
  for (let k = 0; k < 12; k++) {
    const a0 = rot + k * SEG - SEG / 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(C, C);
    if (polygon) {
      ctx.lineTo(C + Math.cos(a0) * r, C + Math.sin(a0) * r);
      ctx.lineTo(C + Math.cos(a0 + SEG) * r, C + Math.sin(a0 + SEG) * r);
    } else ctx.arc(C, C, r, a0, a0 + SEG + 0.002);
    ctx.closePath();
    ctx.fillStyle = p.c[colors[k % 2]];
    ctx.fill();
  }
}

function element(ctx: CanvasRenderingContext2D, i: number, look: Look, s: ReturnType<typeof rosette>, p: Palette) {
  switch (i) {
    case 4:
      return fan(ctx, 445, s.outer, look.outer, p, true);
    case 3:
      return fan(ctx, 285, s.inner, look.inner, p, false);
    case 2:
      ctx.beginPath();
      ctx.arc(C, C, 170, 0, Math.PI * 2);
      ctx.fillStyle = p.c[look.disc];
      return ctx.fill();
    case 1:
      ctx.save();
      ctx.translate(C, C);
      ctx.rotate(Math.PI / 4 + s.diamond);
      ctx.beginPath();
      ctx.roundRect(-88, -88, 176, 176, 34);
      ctx.fillStyle = p.c[look.diamond];
      ctx.fill();
      return ctx.restore();
    default:
      ctx.beginPath();
      ctx.arc(C, C, 56 * s.iris, 0, Math.PI * 2);
      ctx.fillStyle = p.c[YELLOW];
      return ctx.fill();
  }
}

export function drawRosette(ctx: CanvasRenderingContext2D, t: number, p: Palette) {
  const s = rosette(t);
  ctx.fillStyle = p.c[YELLOW];
  ctx.fillRect(0, 0, VIEW, VIEW);
  ctx.save();
  ctx.translate(C, C);
  ctx.scale(s.zoom, s.zoom);
  ctx.translate(-C, -C);
  // Outside in, so each element covers the middle of the one below (rings without holes to cut).
  for (let i = 4; i >= 0; i--) {
    if (s.reveal[i] <= 0 || s.scale[i] <= 0) continue;
    ctx.save();
    ctx.translate(C, C);
    ctx.scale(s.scale[i], s.scale[i]);
    ctx.translate(-C, -C);
    sweep(ctx, s.reveal[i]);
    ctx.clip();
    element(ctx, i, A, s, p);
    if (s.swap[i] > 0) {
      sweep(ctx, s.swap[i]);
      ctx.clip();
      element(ctx, i, B, s, p);
    }
    ctx.restore();
  }
  ctx.restore();
}
