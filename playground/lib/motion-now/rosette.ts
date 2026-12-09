/**
 * Geometry for the spiral rosette (from the brand posters), in a 100×100 box: rings of
 * overlapping petals, each ring smaller and turned a little further, with a radial tick on
 * every petal. Drawn outer ring first so the inner rings sit on top.
 */
export type Petal = { x: number; y: number; r: number; tone: number; tick: [number, number, number, number] };

/** Rounded so server and browser render identical attributes (Math.cos can differ in the last digit). */
const f = (n: number) => Math.round(n * 100) / 100;

const RINGS = [
  { n: 11, d: 31, r: 14 },
  { n: 10, d: 23, r: 11 },
  { n: 8, d: 15.5, r: 8.6 },
  { n: 6, d: 8.5, r: 6.6 },
];

export function rosette(tones = 3): { petals: Petal[]; core: { x: number; y: number; r: number } } {
  const petals: Petal[] = [];
  RINGS.forEach((ring, k) => {
    const step = (Math.PI * 2) / ring.n;
    for (let i = 0; i < ring.n; i++) {
      const a = i * step + k * 0.42;
      const x = 50 + Math.cos(a) * ring.d;
      const y = 50 + Math.sin(a) * ring.d;
      const t1 = ring.d + ring.r * 0.05;
      const t2 = ring.d + ring.r * 0.75;
      petals.push({
        x: f(x),
        y: f(y),
        r: ring.r,
        tone: (i + k) % tones,
        tick: [f(50 + Math.cos(a + 0.12) * t1), f(50 + Math.sin(a + 0.12) * t1), f(50 + Math.cos(a + 0.12) * t2), f(50 + Math.sin(a + 0.12) * t2)],
      });
    }
  });
  return { petals, core: { x: 50, y: 50, r: 7.5 } };
}
