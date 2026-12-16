/** Paints the stripes. Edges are sampled top to bottom so the barrel warp bends them. */
import { BLUE, GREEN, MIST, ORANGE, PINK, SKY, VIEW, YELLOW } from "./data";
import { mod } from "./easing";
import { COLUMNS, stripes, type StripesState } from "./stripes";
import type { Palette } from "./types";

const W = VIEW / 6.5;
const CX = VIEW / 2;
const SAMPLES = 20;
const TOP = [MIST, PINK, MIST, ORANGE, MIST, PINK, YELLOW, ORANGE];
const BOTTOM = [ORANGE, PINK, MIST, GREEN, PINK, YELLOW, BLUE, ORANGE];

/** y0..y1 is the visible band; wy0..wy1 is the band the barrel is measured on. */
type Half = { y0: number; y1: number; wy0: number; wy1: number; dir: 1 | -1; colors: number[] };

function warpX(x: number, y: number, h: Half, s: StripesState): number {
  const cy = (h.wy0 + h.wy1) / 2;
  const hh = Math.max(1, (h.wy1 - h.wy0) / 2);
  const v = (y - cy) / hh;
  const bulged = CX + (x - CX) * (1 + s.warp * (1 - v * v));
  return CX + (bulged - CX) * (1 - s.squeeze);
}

function half(ctx: CanvasRenderingContext2D, h: Half, s: StripesState, p: Palette, dx: number) {
  if (h.y1 - h.y0 < 1) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, h.y0, VIEW, h.y1 - h.y0);
  ctx.clip();
  const off = h.dir * s.scroll;
  const first = Math.floor(-off - CX / W) - 3;
  for (let j = first; j < first + 18; j++) {
    const slot = mod(j, COLUMNS);
    const e = s.enter[slot];
    if (e <= 0) continue;
    // Top half drops in from above, bottom half rises from below.
    const ey = (1 - e) * (h.wy1 - h.wy0) * (h.dir === 1 ? -1 : 1);
    const x0 = CX + (j + off - 3.25) * W + dx;
    const x1 = x0 + W + 0.5;
    ctx.beginPath();
    for (let i = 0; i <= SAMPLES; i++) {
      const y = h.wy0 + ((h.wy1 - h.wy0) * i) / SAMPLES;
      ctx.lineTo(warpX(x0, y, h, s), y + ey);
    }
    for (let i = SAMPLES; i >= 0; i--) {
      const y = h.wy0 + ((h.wy1 - h.wy0) * i) / SAMPLES;
      ctx.lineTo(warpX(x1, y, h, s), y + ey);
    }
    ctx.closePath();
    ctx.fillStyle = p.c[h.colors[slot]];
    ctx.fill();
  }
  ctx.restore();
}

export function drawStripes(ctx: CanvasRenderingContext2D, t: number, p: Palette) {
  const s = stripes(t);
  ctx.fillStyle = p.c[SKY];
  ctx.fillRect(0, 0, VIEW, VIEW);
  const halves: Half[] = [
    // The top keeps its shape and is simply covered; the bottom re-bulges as it grows.
    { y0: 0, y1: s.split, wy0: 0, wy1: VIEW / 2, dir: 1, colors: TOP },
    { y0: s.split, y1: VIEW, wy0: s.split, wy1: VIEW, dir: -1, colors: BOTTOM },
  ];
  // Motion smear: at speed, average several offset copies across one frame's travel.
  const travel = (Math.abs(s.speed) * W) / 60;
  const copies = travel > 2 ? 6 : 1;
  for (const h of halves) {
    for (let k = 0; k < copies; k++) {
      const dx = copies === 1 ? 0 : h.dir * travel * (k / (copies - 1) - 0.5);
      ctx.globalAlpha = 1 / (k + 1);
      half(ctx, h, s, p, dx);
    }
    ctx.globalAlpha = 1;
  }
}
