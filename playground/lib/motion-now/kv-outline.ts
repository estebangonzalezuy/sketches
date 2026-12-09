import type { Shape } from "./kv-motif";

/**
 * Outlines to construct, as kv-posters draws them: a polyline plus the bezier anchors a
 * vector app shows (ellipses get four anchors with kappa handles, rectangles their corners).
 */
export type Pt = [number, number];
export type Anchor = { x: number; y: number; hx?: number; hy?: number };
export type Stroke = { pts: Pt[]; anchors: Anchor[] };
export type Box = { x: number; y: number; w: number; h: number };

const KAPPA = 0.5523;

export function ellipseStroke(cx: number, cy: number, rx: number, ry: number, rot = 0): Stroke {
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  const at = (x: number, y: number): Pt => [cx + x * c - y * s, cy + x * s + y * c];
  const pts: Pt[] = [];
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    pts.push(at(Math.cos(a) * rx, Math.sin(a) * ry));
  }
  const anchors = [0, 1, 2, 3].map((q) => {
    const a = (q * Math.PI) / 2;
    const [x, y] = at(Math.cos(a) * rx, Math.sin(a) * ry);
    const tx = -Math.sin(a) * rx * KAPPA;
    const ty = Math.cos(a) * ry * KAPPA;
    return { x, y, hx: tx * c - ty * s, hy: tx * s + ty * c };
  });
  return { pts, anchors };
}

export function rectStroke(x: number, y: number, w: number, h: number, rot = 0, cx = x + w / 2, cy = y + h / 2): Stroke {
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  const corner = (px: number, py: number): Pt => [cx + (px - cx) * c - (py - cy) * s, cy + (px - cx) * s + (py - cy) * c];
  const pts = [corner(x, y), corner(x + w, y), corner(x + w, y + h), corner(x, y + h)];
  return { pts: [...pts, pts[0]], anchors: pts.map(([px, py]) => ({ x: px, y: py })) };
}

export function strokesOf(shapes: Shape[]): Stroke[] {
  return shapes.map((s) => {
    if (s.k === "circle") return ellipseStroke(s.x, s.y, s.r, s.r);
    if (s.k === "ellipse") return ellipseStroke(s.x, s.y, s.rx, s.ry, s.a);
    return rectStroke(s.x - s.w / 2, s.y - s.h / 2, s.w, s.h, s.a);
  });
}

export function boxOf(strokes: Stroke[]): Box {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const s of strokes)
    for (const [x, y] of s.pts) {
      x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
    }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

/**
 * When each element constructs (seconds): blocks one after another, then the motif. Each
 * element's progress k runs 0 → 1 over its window, as kv-posters' construct effect.
 */
export function timeline(blocks: number) {
  const starts = Array.from({ length: blocks }, (_, i) => 0.12 + i * 0.15);
  const durs = starts.map(() => 0.85);
  const motifStart = (starts.at(-1) ?? 0) + 0.3;
  return { starts: [...starts, motifStart], durs: [...durs, 1.5], total: motifStart + 1.5 };
}

export const progress = (t: number, start: number, dur: number) => Math.min(1, Math.max(0, (t - start) / dur));
