"use client";

import { useMemo, useRef } from "react";
import { B_ACCENT, B_INK, bloom } from "../bloom";
import { runs } from "../pixel-charts";
import { useInView } from "./use-in-view";
import { useTilt } from "./use-tilt";

const EASE = "var(--ease-out-smooth)";

/**
 * The bloom illustration: the pixel flower whose band sectors are the answer shares.
 * Colours come from the pair (--mn-bl0…3, accent --mn-bla). It opens from the centre with
 * a slow turn into place when in view, and leans toward the pointer.
 */
export function Bloom({ pcts, className = "", n = 84 }: { pcts: number[]; className?: string; n?: number }) {
  const wrap = useRef<HTMLDivElement>(null);
  const active = useInView(wrap, 0.2);
  useTilt(wrap);
  const strips = useMemo(() => {
    const b = bloom(pcts, n);
    return runs({ cols: b.n, rows: b.n, cells: b.cells });
  }, [pcts, n]);
  return (
    <div ref={wrap} aria-hidden className={`will-change-transform ${className}`}>
      <svg
        viewBox={`0 0 ${n} ${n}`}
        className="block w-full"
        shapeRendering="crispEdges"
        style={{
          clipPath: active ? "circle(72% at 50% 50%)" : "circle(0% at 50% 50%)",
          transform: active ? "rotate(0deg) scale(1)" : "rotate(-24deg) scale(0.86)",
          transition: `clip-path 1600ms ${EASE}, transform 1800ms ${EASE}`,
        }}
      >
        {strips.map((s, i) => (
          <rect key={i} x={s.x} y={s.y} width={s.w + 0.02} height={1.02} fill={s.c === B_INK ? "var(--mn-ink)" : s.c === B_ACCENT ? "var(--mn-bla)" : `var(--mn-bl${s.c % 4})`} />
        ))}
      </svg>
    </div>
  );
}
