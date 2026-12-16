/** Canvas can't use Tailwind classes, so it resolves the theme tokens to rgb on a 1×1 canvas. */
import type { Palette } from "./types";

function resolve(css: string, fallback: string): string {
  const c = document.createElement("canvas");
  c.width = c.height = 1;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx || !css) return fallback;
  ctx.fillStyle = css;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return `rgb(${r}, ${g}, ${b})`;
}

export function readPalette(colors: string[], el: Element = document.documentElement): Palette {
  const style = getComputedStyle(el);
  return {
    c: colors,
    background: resolve(style.getPropertyValue("--background").trim(), "Canvas"),
    foreground: resolve(style.getPropertyValue("--foreground").trim(), "CanvasText"),
  };
}
