/**
 * Geometry for the Motion, Now flower (from the brand posters), in a 100×100 box: two
 * scalloped rings, a circle with radial ticks and small squares, and a cluster of seven
 * circles at the centre.
 */
export type Circle = { x: number; y: number; r: number };

const C = 50;
/** Rounded so server and browser render identical attributes (Math.cos can differ in the last digit). */
const f = (n: number) => Math.round(n * 100) / 100;
const polar = (a: number, d: number) => ({ x: f(C + Math.cos(a) * d), y: f(C + Math.sin(a) * d) });

/** A closed scalloped outline: `n` round bumps on a circle of radius `radius`. */
export function scallop(radius: number, n: number, phase = 0): string {
  const step = (Math.PI * 2) / n;
  const pts = Array.from({ length: n + 1 }, (_, i) => polar(i * step + phase, radius));
  const chord = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
  const r = f(chord * 0.52);
  let d = `M${f(pts[0].x)},${f(pts[0].y)}`;
  for (let i = 1; i <= n; i++) d += ` A${r},${r} 0 0 1 ${f(pts[i].x)},${f(pts[i].y)}`;
  return `${d} Z`;
}

/** A radial bar from r1 to r2, `w` wide, as a closed polygon. */
function bar(a: number, r1: number, r2: number, w: number): string {
  const nx = Math.cos(a + Math.PI / 2) * (w / 2);
  const ny = Math.sin(a + Math.PI / 2) * (w / 2);
  const p = polar(a, r1);
  const q = polar(a, r2);
  return `M${f(p.x + nx)},${f(p.y + ny)} L${f(q.x + nx)},${f(q.y + ny)} L${f(q.x - nx)},${f(q.y - ny)} L${f(p.x - nx)},${f(p.y - ny)} Z`;
}

export type Flower = { outer: string; inner: string; ring: Circle; ticks: string[]; squares: { x: number; y: number; s: number }[]; cluster: Circle[] };

export function flower(petals = 18, ticks = 12): Flower {
  const tStep = (Math.PI * 2) / ticks;
  const cr = 6.6;
  return {
    outer: scallop(42, petals),
    inner: scallop(35, petals - 2, Math.PI / (petals - 2)),
    ring: { x: C, y: C, r: 27 },
    ticks: Array.from({ length: ticks }, (_, i) => bar(i * tStep - Math.PI / 2, 27, i % 3 === 0 ? 37 : 34, 1.4)),
    squares: Array.from({ length: ticks }, (_, i) => ({ ...polar(i * tStep - Math.PI / 2 + tStep / 2, 34), s: 2.2 })),
    cluster: [{ x: C, y: C, r: cr }, ...Array.from({ length: 6 }, (_, i) => ({ ...polar((i * Math.PI) / 3 - Math.PI / 2, cr * 2.05), r: cr }))],
  };
}
