import type { AnimKey, AnimSetting, Bezier, CurvesFile } from "./types";

/** x or y of a cubic-bezier from (0,0) to (1,1) with control values a, b at parameter t. */
function coord(t: number, a: number, b: number): number {
  const u = 1 - t;
  return 3 * u * u * t * a + 3 * u * t * t * b + t * t * t;
}

/** The easing function y(x) of a cubic-bezier, like CSS `cubic-bezier()` (bisection on x). */
export function bezierEase([x1, y1, x2, y2]: Bezier): (x: number) => number {
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      if (coord(mid, x1, x2) < x) lo = mid;
      else hi = mid;
    }
    return coord((lo + hi) / 2, y1, y2);
  };
}

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const round2 = (v: number) => Math.round(v * 100) / 100;

export function cssBezier(b: Bezier): string {
  return `cubic-bezier(${b.map(round2).join(", ")})`;
}

/** The curves.json the render scripts read. */
export function curvesFile(settings: Record<AnimKey, AnimSetting>): CurvesFile {
  const out = {} as CurvesFile;
  for (const [k, s] of Object.entries(settings) as [AnimKey, AnimSetting][]) {
    out[k] = { bezier: s.bezier.map(round2) as Bezier, seconds: round2(s.seconds) };
  }
  return out;
}

/** curves.json text: one line per animation, so it reads and pastes easily. */
export function formatCurves(file: CurvesFile): string {
  const lines = Object.entries(file).map(
    ([k, s]) => `  "${k}": { "bezier": [${s.bezier.join(", ")}], "seconds": ${s.seconds} }`,
  );
  return `{\n${lines.join(",\n")}\n}`;
}
