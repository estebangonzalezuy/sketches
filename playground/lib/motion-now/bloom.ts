/**
 * The bloom: the Motion, Now flower as a layered pixel illustration. Three stacked
 * scallops, an inner scallop, a ring with ticks and small squares, and the seven-circle
 * cluster, outlined in ink. Every band is cut into sectors by the answer shares, each band
 * turned a little further, so the patchwork is the data.
 *
 * Cell values: an answer index (drawn in the pair's bloom colours, index mod 4), INK (outline), ACCENT (ticks, squares, circles), or -1.
 */
export const B_INK = -2;
export const B_ACCENT = -3;

const TAU = Math.PI * 2;

function scallop(dx: number, dy: number, rc: number, bumps: number, br: number, phase: number): boolean {
  const r = Math.hypot(dx, dy);
  if (r <= rc) return true;
  if (r > rc + br) return false;
  const step = TAU / bumps;
  const a = Math.atan2(dy, dx) - phase;
  const k = Math.round(a / step);
  for (const j of [k - 1, k, k + 1]) {
    const ba = phase + j * step;
    if (Math.hypot(dx - Math.cos(ba) * rc, dy - Math.sin(ba) * rc) <= br) return true;
  }
  return false;
}

/** Which answer a direction belongs to, sectors sized by share, turned by `turn`. */
function sector(theta: number, bounds: number[], turn: number): number {
  const t = (((theta - turn) % TAU) + TAU) % TAU;
  const i = bounds.findIndex((b) => t < b);
  return i === -1 ? bounds.length - 1 : i;
}

export type Bloom = { n: number; cells: number[] };

/** `pcts` sizes the sectors; `n` is the grid side in cells. */
export function bloom(pcts: number[], n = 84): Bloom {
  const total = pcts.reduce((a, b) => a + b, 0) || 1;
  let acc = 0;
  const bounds = pcts.map((p) => (acc += (p / total) * TAU));
  const S = 50 / 46; // flower radius 46 in a 100 box
  const bumps = 16;
  const step = TAU / bumps;
  const layers = [
    { rc: 37, br: 8.2, phase: 0 },
    { rc: 33.5, br: 7.6, phase: step * 0.2 },
    { rc: 30, br: 7, phase: step * 0.4 },
    { rc: 26.5, br: 5.6, phase: step * 0.5 },
  ];
  const cluster = [{ x: 0, y: 0 }, ...Array.from({ length: 6 }, (_, i) => ({ x: Math.cos((i * TAU) / 6 - TAU / 4) * 9.8, y: Math.sin((i * TAU) / 6 - TAU / 4) * 9.8 }))];
  const region = new Array(n * n).fill(-1);
  const cells = new Array(n * n).fill(-1);

  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const dx = ((x + 0.5) / n) * 100 * S - 50 * S;
      const dy = ((y + 0.5) / n) * 100 * S - 50 * S;
      const r = Math.hypot(dx, dy);
      const th = Math.atan2(dy, dx);
      const i = y * n + x;
      const inC = cluster.findIndex((c) => Math.hypot(dx - c.x, dy - c.y) <= 4.8);
      let band = -1;
      if (inC >= 0) band = 10 + inC;
      else if (r <= 15.5) band = 6;
      else if (r <= 23) band = 5;
      else
        for (let k = layers.length - 1; k >= 0; k--)
          if (scallop(dx, dy, layers[k].rc, bumps, layers[k].br, layers[k].phase)) {
            band = k + 1;
            break;
          }
      if (band === -1) continue;
      region[i] = band;
      if (band >= 10) {
        cells[i] = B_ACCENT;
        continue;
      }
      // thin ticks and small outlined squares on the ring
      if (band === 5) {
        const slot = TAU / 12;
        const a = (((th + TAU / 4) % slot) + slot) % slot;
        const off = Math.min(a, slot - a) * r;
        if (r > 16.5 && off < 0.75) {
          cells[i] = B_ACCENT;
          continue;
        }
        const u = Math.abs(r - 19.6);
        const v = Math.abs(a - slot / 2) * r;
        if (u < 1.3 && v < 1.3) {
          cells[i] = B_ACCENT;
          continue;
        }
        if (u < 2.1 && v < 2.1) {
          cells[i] = B_INK;
          continue;
        }
      }
      cells[i] = sector(th, bounds, band * 0.55 + 0.3);
    }
  // ink outline where the band changes, or at the outer edge
  const out = cells.slice();
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const i = y * n + x;
      if (region[i] === -1) continue;
      const nb = [x > 0 ? region[i - 1] : -1, x < n - 1 ? region[i + 1] : -1, y > 0 ? region[i - n] : -1, y < n - 1 ? region[i + n] : -1];
      // the silhouette, then the inner scallop, ring, core and circles; the stacked outer
      // scallops meet without lines, as offset prints
      if (nb.some((b) => b === -1 || (region[i] >= 4 && b < region[i]))) out[i] = B_INK;
    }
  return { n, cells: out };
}
