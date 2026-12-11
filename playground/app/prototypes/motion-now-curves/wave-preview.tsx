"use client";

import { useRef } from "react";
import { bezierEase } from "./bezier";
import { TONES } from "./tones";
import type { AnimSetting } from "./types";
import { useLoop } from "./use-loop";

const N = 24;
const ROWS = 30;
const BANDS = [0.7, 0.12, 0.1, 0.08]; // share of a column's height per band, bottom up
const BAND_TONES = [0, 1, 6, 3];

/** The cover wave: every column rises and falls with the curve, each a little later than the last. */
export function WavePreview({ setting }: { setting: AnimSetting }) {
  const rects = useRef<(SVGRectElement | null)[]>([]);
  const ease = bezierEase(setting.bezier);
  useLoop((t) => {
    const period = setting.seconds;
    for (let x = 0; x < N; x++) {
      const ph = (((t + (x * 0.7 * period) / 16) % period) + period) % period / period;
      const e = ph < 0.5 ? ease(ph * 2) : ease((1 - ph) * 2);
      const h = ROWS * (0.55 + 0.42 * (e - 0.5) * 2);
      let y = ROWS;
      BANDS.forEach((share, b) => {
        const r = rects.current[x * BANDS.length + b];
        const bh = h * share;
        y -= bh;
        if (r) {
          r.setAttribute("y", String(y));
          r.setAttribute("height", String(Math.max(0, bh)));
        }
      });
    }
  }, 0);
  return (
    <svg viewBox={`0 0 ${N} ${ROWS}`} preserveAspectRatio="none" className="size-full" aria-hidden>
      <rect width={N} height={ROWS} fill={TONES[5]} />
      {Array.from({ length: N }, (_, x) =>
        BANDS.map((_, b) => (
          <rect key={`${x}-${b}`} ref={(el) => void (rects.current[x * BANDS.length + b] = el)} x={x} width={1.02} y={0} height={0} fill={TONES[BAND_TONES[b]]} />
        )),
      )}
    </svg>
  );
}
