import type { Box, Stroke } from "./kv-outline";

/**
 * kv-posters' Construct, drawn crisp over the pixel picture. For one element at progress k:
 *   0.00–0.20  dashed bounding box with corner ticks, centre cross and size label
 *   0.03–0.45  with a note: typed into the box with a caret, then wiped
 *   0.05–0.75  outlines draw on, anchors and bezier handles riding along, a pen tip at the head
 *   0.70–1.00  the technical marks fade away (the finished pixels arrive at 0.55, elsewhere)
 * Coordinates are scene units; `z` scales them to canvas pixels.
 */
export type Pen = { ink: string; paper: string; z: number; lw: number; font: string };

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** A steep quintic ease-out: marks shoot out, then settle. */
const ease = (v: number) => 1 - (1 - clamp01(v)) ** 5;

export function construct(ctx: CanvasRenderingContext2D, box: Box, strokes: Stroke[], k: number, pen: Pen, note?: string[]) {
  if (k <= 0) return;
  const tech = k < 0.7 ? 1 : clamp01(1 - (k - 0.7) / 0.3);
  if (tech <= 0) return;
  ctx.save();
  ctx.globalAlpha = tech;
  ctx.strokeStyle = pen.ink;
  ctx.fillStyle = pen.ink;
  guide(ctx, box, ease(k / 0.2), pen);
  if (note) notes(ctx, box, k, pen, note);
  const draw = ease(note ? (k - 0.2) / 0.55 : (k - 0.05) / 0.65);
  strokes.forEach((s, i) => {
    const local = clamp01(draw * 1.25 - (i / Math.max(1, strokes.length)) * 0.25);
    if (local > 0) partial(ctx, s, local, pen);
  });
  ctx.restore();
}

function guide(ctx: CanvasRenderingContext2D, b: Box, g: number, pen: Pen) {
  const z = pen.z;
  const [x, y, w, h] = [b.x * z, b.y * z, b.w * z, b.h * z];
  const t = Math.min(w, h) * 0.08 + 6;
  ctx.save();
  ctx.lineWidth = pen.lw;
  ctx.globalAlpha *= 0.55 * g;
  ctx.setLineDash([pen.lw * 6, pen.lw * 5]);
  ctx.strokeRect(x, y, w * g, h * g);
  ctx.setLineDash([]);
  ctx.beginPath();
  for (const [px, py, dx, dy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) {
    ctx.moveTo(px - dx * t * 0.4, py);
    ctx.lineTo(px + dx * t, py);
    ctx.moveTo(px, py - dy * t * 0.4);
    ctx.lineTo(px, py + dy * t);
  }
  const cx = x + w / 2;
  const cy = y + h / 2;
  ctx.moveTo(cx - t, cy);
  ctx.lineTo(cx + t, cy);
  ctx.moveTo(cx, cy - t);
  ctx.lineTo(cx, cy + t);
  ctx.stroke();
  ctx.globalAlpha /= 0.55;
  ctx.font = `600 ${pen.lw * 10}px ${pen.font}`;
  ctx.letterSpacing = `${-0.5 * pen.lw}px`;
  ctx.textBaseline = "bottom";
  ctx.fillText(`${Math.round(w / pen.lw)} × ${Math.round(h / pen.lw)}`, x, y - pen.lw * 3);
  ctx.restore();
}

function notes(ctx: CanvasRenderingContext2D, b: Box, k: number, pen: Pen, lines: string[]) {
  const type = clamp01((k - 0.03) / 0.22);
  const wipe = clamp01((k - 0.28) / 0.17);
  if (type <= 0 || wipe >= 1) return;
  const z = pen.z;
  const [x, y, w, h] = [b.x * z, b.y * z, b.w * z, b.h * z];
  const size = Math.max(pen.lw * 9, Math.min(pen.lw * 13, h / (lines.length * 2.4 + 1), w / 11));
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.globalAlpha *= 1 - wipe;
  ctx.textBaseline = "top";
  ctx.letterSpacing = `${-0.05 * size}px`;
  const maxW = w - size * 1.2;
  const rows: { text: string; title: boolean }[] = [];
  lines.forEach((line, i) => {
    ctx.font = `${i === 0 ? 700 : 500} ${size}px ${pen.font}`;
    let cur = "";
    for (const word of line.split(" ")) {
      const next = cur ? `${cur} ${word}` : word;
      if (cur && ctx.measureText(next).width > maxW) {
        rows.push({ text: cur, title: i === 0 });
        cur = word;
      } else cur = next;
    }
    rows.push({ text: cur, title: i === 0 });
  });
  let left = Math.floor(rows.reduce((n, r) => n + r.text.length, 0) * type);
  rows.forEach((row, i) => {
    if (left <= 0) return;
    const shown = row.text.slice(0, left);
    left -= row.text.length;
    ctx.font = `${row.title ? 700 : 500} ${size}px ${pen.font}`;
    const ty = y + size * 0.6 + i * size * 1.25;
    ctx.fillText(shown, x + size * 0.6, ty);
    if (left < 0 && type < 1) ctx.fillRect(x + size * 0.6 + ctx.measureText(shown).width + 2, ty, Math.max(1, size * 0.08), size);
  });
  ctx.restore();
}

function partial(ctx: CanvasRenderingContext2D, s: Stroke, f: number, pen: Pen) {
  const z = pen.z;
  const p = s.pts.map(([x, y]) => [x * z, y * z]);
  let total = 0;
  const seg: number[] = [];
  for (let i = 1; i < p.length; i++) seg.push((total += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])));
  const upto = total * f;
  ctx.lineWidth = pen.lw * 1.4;
  ctx.beginPath();
  ctx.moveTo(p[0][0], p[0][1]);
  let head = p[0];
  for (let i = 1; i < p.length; i++) {
    if (seg[i - 1] <= upto) {
      ctx.lineTo(p[i][0], p[i][1]);
      head = p[i];
    } else {
      const prev = i > 1 ? seg[i - 2] : 0;
      const t = (upto - prev) / Math.max(1e-6, seg[i - 1] - prev);
      head = [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t];
      ctx.lineTo(head[0], head[1]);
      break;
    }
  }
  ctx.stroke();
  const a = pen.lw * 4;
  const shown = Math.ceil(s.anchors.length * Math.min(1, f * 1.05));
  for (const an of s.anchors.slice(0, shown)) {
    const [ax, ay] = [an.x * z, an.y * z];
    if (an.hx !== undefined && an.hy !== undefined) {
      const [hx, hy] = [an.hx * z, an.hy * z];
      ctx.lineWidth = pen.lw * 0.7;
      ctx.beginPath();
      ctx.moveTo(ax - hx, ay - hy);
      ctx.lineTo(ax + hx, ay + hy);
      ctx.stroke();
      for (const sg of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(ax + sg * hx, ay + sg * hy, a * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = pen.paper;
    ctx.fillRect(ax - a / 2, ay - a / 2, a, a);
    ctx.lineWidth = pen.lw * 0.8;
    ctx.strokeRect(ax - a / 2, ay - a / 2, a, a);
    ctx.fillStyle = pen.ink;
  }
  if (f < 1) {
    ctx.beginPath();
    ctx.arc(head[0], head[1], a * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
}
