import type { Inks } from "../kv-paint";

let probe: CanvasRenderingContext2D | null = null;

/** Any CSS colour as [r, g, b], resolved by painting it on a 1×1 canvas. */
export function toRgb(css: string): [number, number, number] {
  if (!probe) {
    const c = document.createElement("canvas");
    c.width = c.height = 1;
    probe = c.getContext("2d", { willReadFrequently: true });
  }
  if (!probe) return [0, 0, 0];
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = css;
  probe.fillRect(0, 0, 1, 1);
  const d = probe.getImageData(0, 0, 1, 1).data;
  return [d[0], d[1], d[2]];
}

/** The section's colours (CSS variables on the element): field, ink, accent, answer tones. */
export function readInks(el: Element): Inks {
  const cs = getComputedStyle(el);
  const v = (n: string) => cs.getPropertyValue(n).trim();
  const bg = v("--mn-bg") || "#f3eddb";
  const fg = v("--mn-fg") || "#0c0c0c";
  const [a, b] = [toRgb(bg), toRgb(fg)];
  const line = `rgb(${a.map((c, i) => Math.round(c * 0.8 + b[i] * 0.2)).join(",")})`;
  return { bg, fg, line, flower: v("--mn-ink") || "#0c0c0c", accent: v("--mn-bla") || fg, tones: Array.from({ length: 7 }, (_, i) => v(`--mn-t${i}`)) };
}
