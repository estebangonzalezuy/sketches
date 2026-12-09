import { flower } from "./flower-geometry";

/**
 * The Motion, Now flower rasterised onto an n×n grid of squares: the scalloped edge, the
 * ring, the radial ticks and the centre cluster, each a set of cells. `d` (0–1) is the
 * distance from the centre, for drawing from the middle outward.
 */
export type PixelCell = { x: number; y: number; kind: "edge" | "ring" | "tick" | "core"; d: number };

const BUMPS = 16;
const R = 40;

function insideScallop(px: number, py: number): boolean {
  const dx = px - 50;
  const dy = py - 50;
  if (Math.hypot(dx, dy) <= R) return true;
  const step = (Math.PI * 2) / BUMPS;
  const br = R * Math.sin(step / 2) * 1.12;
  for (let i = 0; i < BUMPS; i++) {
    const bx = 50 + Math.cos(i * step) * R;
    const by = 50 + Math.sin(i * step) * R;
    if (Math.hypot(px - bx, py - by) <= br) return true;
  }
  return false;
}

export function pixelFlower(n = 41): PixelCell[] {
  const f = flower();
  const cell = 100 / n;
  const at = (i: number) => (i + 0.5) * cell;
  const cells: PixelCell[] = [];
  const tickAngles = Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6 - Math.PI / 2);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const px = at(x);
      const py = at(y);
      const dist = Math.hypot(px - 50, py - 50);
      const d = Math.round((dist / 50) * 100) / 100;
      if (f.cluster.some((c) => Math.abs(Math.hypot(px - c.x, py - c.y) - c.r * 0.92) < cell * 0.55)) {
        cells.push({ x, y, kind: "core", d });
        continue;
      }
      if (Math.abs(dist - f.ring.r) < cell * 0.55) {
        cells.push({ x, y, kind: "ring", d });
        continue;
      }
      if (dist > f.ring.r && dist < 35 && tickAngles.some((a) => Math.abs(Math.sin(Math.atan2(py - 50, px - 50) - a)) * dist < cell * 0.5 && Math.cos(Math.atan2(py - 50, px - 50) - a) > 0)) {
        cells.push({ x, y, kind: "tick", d });
        continue;
      }
      if (insideScallop(px, py) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([ox, oy]) => !insideScallop(at(x + ox), at(y + oy)))) {
        cells.push({ x, y, kind: "edge", d });
      }
    }
  }
  return cells;
}
