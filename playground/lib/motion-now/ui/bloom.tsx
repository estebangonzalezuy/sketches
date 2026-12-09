"use client";

import { useMemo, useRef } from "react";
import { B_ACCENT, B_INK, bloom } from "../bloom";
import { runs } from "../pixel-charts";
import { useInView } from "./use-in-view";

/**
 * The bloom illustration: the pixel flower whose band sectors are the answer shares.
 * Colours come from the pair (--mn-bl0…3, accent --mn-bla). Opens from the centre in steps.
 */
export function Bloom({ pcts, className = "", n = 84 }: { pcts: number[]; className?: string; n?: number }) {
  const ref = useRef<SVGSVGElement>(null);
  const active = useInView(ref, 0.2);
  const strips = useMemo(() => {
    const b = bloom(pcts, n);
    return runs({ cols: b.n, rows: b.n, cells: b.cells });
  }, [pcts, n]);
  return (
    <svg ref={ref} aria-hidden viewBox={`0 0 ${n} ${n}`} className={`block ${className}`} shapeRendering="crispEdges">
      <g style={{ clipPath: active ? "circle(75% at 50% 50%)" : "circle(0% at 50% 50%)", transition: "clip-path 1600ms steps(14)" }}>
        {strips.map((s, i) => (
          <rect key={i} x={s.x} y={s.y} width={s.w + 0.02} height={1.02} fill={s.c === B_INK ? "var(--mn-ink)" : s.c === B_ACCENT ? "var(--mn-bla)" : `var(--mn-bl${s.c % 4})`} />
        ))}
      </g>
    </svg>
  );
}
