/**
 * The kv-posters motifs as plain shapes, so they can be painted at any resolution (here: a
 * low-res canvas that is then snapped to the palette, for the pixel look). Same build as
 * kv-posters: the spiral's rings twist open outside-in, the flower's petals fan out one by
 * one, then ticks, disc and dots pop in. `p` is build progress 0–1, `spin` the loop angle.
 * Shapes come back to front; each one hides what is behind it (see-through interiors).
 */
export type Fill = "cut" | "paper" | "accent";
export type Shape =
  | { k: "circle"; x: number; y: number; r: number; fill: Fill }
  | { k: "ellipse"; x: number; y: number; rx: number; ry: number; a: number; fill: Fill }
  | { k: "bar"; x: number; y: number; w: number; h: number; a: number; fill: Fill };

export type MotifKind = "spiral" | "flower";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** kv-posters' build curve: cubic ease-out. */
export const out = (v: number) => 1 - (1 - clamp01(v)) ** 3;

export function spiral(cx: number, cy: number, R: number, p: number, spin: number, rot = 0, rings = 4, perRing = 9): Shape[] {
  const shapes: Shape[] = [];
  if (p <= 0) return shapes;
  for (let k = rings - 1; k >= 0; k--) {
    const g = out(p * 1.6 - (rings - 1 - k) * 0.14);
    if (g <= 0) continue;
    const rr = R * (0.3 + (0.7 * (k + 1)) / rings) * g;
    const cr = rr * 0.42;
    const twist = rot + k * 0.5 + spin * (1 + (rings - k) * 0.15) - (1 - g) * 1.2;
    for (let j = 0; j < perRing; j++) {
      const a = twist + (j * Math.PI * 2) / perRing;
      const x = cx + Math.cos(a) * (rr - cr);
      const y = cy + Math.sin(a) * (rr - cr);
      shapes.push({ k: "circle", x, y, r: cr, fill: "cut" });
      if (k === rings - 1) {
        // a tick inside each outer disc, pointing along the ring
        const ta = a + Math.PI / 2;
        const mid = -cr * 0.62;
        shapes.push({ k: "bar", x: x + Math.sin(ta) * -mid, y: y - Math.cos(ta) * -mid, w: Math.max(1.6, cr * 0.12), h: cr * 0.55, a: ta, fill: "paper" });
      }
    }
  }
  const c = out(p * 2 - 0.8);
  if (c > 0) shapes.push({ k: "circle", x: cx, y: cy, r: R * 0.2 * c, fill: "accent" });
  return shapes;
}

export function flower(cx: number, cy: number, r: number, p: number, spin: number, rot = 0, petals = 12): Shape[] {
  const shapes: Shape[] = [];
  if (p <= 0) return shapes;
  const turn = rot + spin - (1 - out(p)) * 0.8;
  const at = (a: number, d: number) => ({ x: cx + Math.sin(a) * d, y: cy - Math.cos(a) * d });
  const pr = r * 0.32;
  for (let i = 0; i < petals; i++) {
    const k = out(p * 1.8 - (i / petals) * 0.8);
    if (k <= 0) continue;
    const a = turn + (i * Math.PI * 2) / petals;
    shapes.push({ k: "ellipse", ...at(a, (r - pr) * k), rx: pr * 1.05 * k, ry: pr * 1.12 * k, a, fill: "cut" });
  }
  const t = out(p * 2 - 0.9);
  if (t > 0)
    for (let i = 0; i < petals; i++) {
      const a = turn + ((i + 0.5) * Math.PI * 2) / petals;
      const len = r * 0.3 * t;
      shapes.push({ k: "bar", ...at(a, r * 0.5 + len / 2), w: Math.max(1.6, r * 0.05), h: len, a, fill: "paper" });
    }
  const disc = out(p * 2.2 - 0.4);
  if (disc > 0) shapes.push({ k: "circle", x: cx, y: cy, r: r * 0.5 * disc, fill: "accent" });
  const d = r * 0.135;
  for (let i = 0; i < 7; i++) {
    const k = out(((p - 0.45) / 0.55) * 7 - i * 0.6);
    if (k <= 0) continue;
    const a = turn + (i - 1) * (Math.PI / 3);
    const o = i === 0 ? { x: cx, y: cy } : at(a, d * 2.05);
    shapes.push({ k: "circle", ...o, r: d * k, fill: "paper" });
  }
  return shapes;
}

export function motif(kind: MotifKind, cx: number, cy: number, R: number, p: number, spin: number, rot = 0): Shape[] {
  return kind === "spiral" ? spiral(cx, cy, R, p, spin, rot) : flower(cx, cy, R, p, spin, rot);
}

