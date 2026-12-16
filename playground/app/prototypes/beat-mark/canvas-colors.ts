/**
 * Canvas can't use Tailwind classes, so it reads the design tokens and resolves them to rgb
 * on a 1×1 canvas (tokens may be oklch or carry alpha). Tile colors are user data.
 */
import { INK, OUTLINE } from "./data";
import type { ColorRef } from "./types";

type Rgb = [number, number, number];

export type CanvasColors = {
  background: string;
  foreground: string;
  /** Whichever of background/foreground is darker, and lighter. */
  dark: string;
  light: string;
  tiles: string[];
};

function resolve(css: string, fallback: Rgb): Rgb {
  const c = document.createElement("canvas");
  c.width = c.height = 1;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx || !css) return fallback;
  ctx.fillStyle = css;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return [r, g, b];
}

/** Relative luminance, 0..1. */
export function luminance([r, g, b]: Rgb): number {
  const lin = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function hexToRgb(hex: string): Rgb {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const css = (c: Rgb) => `rgb(${c[0]}, ${c[1]}, ${c[2]})`;

export function readCanvasColors(tiles: string[], el: Element = document.documentElement): CanvasColors {
  const style = getComputedStyle(el);
  const bg = resolve(style.getPropertyValue("--background").trim(), [10, 10, 10]);
  const fg = resolve(style.getPropertyValue("--foreground").trim(), [250, 250, 250]);
  const bgDarker = luminance(bg) < luminance(fg);
  return {
    background: css(bg),
    foreground: css(fg),
    dark: css(bgDarker ? bg : fg),
    light: css(bgDarker ? fg : bg),
    tiles,
  };
}

export function fillOf(ref: ColorRef, c: CanvasColors): string {
  if (ref === INK) return c.dark;
  if (ref === OUTLINE) return c.background;
  return c.tiles[ref] ?? c.foreground;
}

/** Text and glyph color that reads on a fill. */
export function inkOn(ref: ColorRef, c: CanvasColors): string {
  if (ref === INK) return c.light;
  if (ref === OUTLINE) return c.foreground;
  const hex = c.tiles[ref];
  return hex && luminance(hexToRgb(hex)) < 0.32 ? c.light : c.dark;
}
