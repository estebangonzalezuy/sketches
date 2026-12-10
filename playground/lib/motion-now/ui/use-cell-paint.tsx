"use client";

import { useState } from "react";
import type { Block } from "../poster-layout";
import { repaint } from "../poster-layout";
import { TONES, tone } from "./tone";

/**
 * Cell-by-cell painting for the cover: pointing at (or tapping) one module cell paints it,
 * repaints it or clears it to the paper, starting from the colour of the block under it.
 * Changes are instant (no growing). Returns the painted cells, drawn over the blocks, and
 * the invisible hit grid, drawn on top of everything.
 */
export function useCellPaint(blocks: Block[], tones: (number | null)[] | null, cols: number, rows: number, seed: number, on: boolean) {
  const [over, setOver] = useState<Record<string, number | null>>({});
  if (!on) return { cells: null, hits: null };

  const key = (x: number, y: number) => `${seed}:${x},${y}`;
  const base = (x: number, y: number) => {
    const i = blocks.findIndex((b) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h);
    return i >= 0 && tones ? tones[i] : null;
  };
  const poke = (x: number, y: number) => {
    const k = key(x, y);
    const now = k in over ? over[k] : base(x, y);
    setOver((o) => ({ ...o, [k]: repaint(now, TONES, Math.random(), Math.random()) }));
  };

  const cells = Object.entries(over)
    .filter(([k]) => k.startsWith(`${seed}:`))
    .map(([k, t]) => {
      const [x, y] = k.slice(k.indexOf(":") + 1).split(",").map(Number);
      return <rect key={k} x={x} y={y} width={1.02} height={1.02} fill={t === null ? "var(--mn-bg)" : tone(t)} />;
    });
  const hits = Array.from({ length: cols * rows }, (_, n) => {
    const x = n % cols;
    const y = Math.floor(n / cols);
    return <rect key={`h${n}`} x={x} y={y} width={1} height={1} fill="transparent" onPointerEnter={() => poke(x, y)} />;
  });
  return { cells, hits };
}
