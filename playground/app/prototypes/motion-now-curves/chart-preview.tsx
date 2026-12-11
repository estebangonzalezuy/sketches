"use client";

import { useRef } from "react";
import { bezierEase, clamp01 } from "./bezier";
import { HOLD } from "./data";
import { TONES } from "./tones";
import type { AnimSetting } from "./types";
import { useLoop } from "./use-loop";

const N = 24;
const ROWS = 16;
const STAGGER = 0.03; // s between columns, as in the videos (0.35 frames at 12 fps)
const SHAPE = Array.from({ length: N }, (_, i) => Math.round((0.25 + 0.7 * Math.abs(Math.sin(i * 0.37 + 0.5))) * ROWS));

/** Columns grow from the base one after another with the curve, hold, then collapse. */
export function ChartPreview({ setting }: { setting: AnimSetting }) {
  const rects = useRef<(SVGRectElement | null)[]>([]);
  const ease = bezierEase(setting.bezier);
  const move = setting.seconds + N * STAGGER;
  useLoop((t) => {
    const cycle = 2 * (move + HOLD);
    const c = t % cycle;
    const growing = c < move + HOLD;
    const local = growing ? c : c - move - HOLD;
    rects.current.forEach((r, i) => {
      if (!r) return;
      const e = ease(clamp01((local - i * STAGGER) / setting.seconds));
      const h = SHAPE[i] * (growing ? e : 1 - e);
      r.setAttribute("y", String(ROWS - h));
      r.setAttribute("height", String(Math.max(0, h)));
    });
  }, move);
  return (
    <svg viewBox={`0 -4 ${N} ${ROWS + 4}`} preserveAspectRatio="none" className="size-full" aria-hidden>
      {SHAPE.map((h, i) => (
        <rect key={i} ref={(el) => void (rects.current[i] = el)} x={i} width={1.02} y={ROWS - h} height={h} fill={TONES[Math.floor(i / 4) % 6]} />
      ))}
    </svg>
  );
}
