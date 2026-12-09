"use client";

import { useMemo, useRef } from "react";
import { INK, runs, type PixelGrid } from "../pixel-charts";
import { tone } from "./tone";
import { useInView } from "./use-in-view";

const B = 1.4; // frame, in cells
const HAIR = { vectorEffect: "non-scaling-stroke" } as const;

/**
 * A chart sheet: paper grid of cells in a frame with pins at the corners, the answers
 * painted as cells. Paints in steps when in view: bottom up, or left to right (`sweep`).
 */
export function PixelSheet({ grid, label, sweep = "up" }: { grid: PixelGrid; label: string; sweep?: "up" | "right" }) {
  const ref = useRef<SVGSVGElement>(null);
  const active = useInView(ref, 0.25);
  const { cols, rows } = grid;
  const strips = useMemo(() => runs(grid), [grid]);
  const lines = useMemo(() => {
    let d = "";
    for (let x = 1; x < cols; x++) d += `M${x} 0V${rows}`;
    for (let y = 1; y < rows; y++) d += `M0 ${y}H${cols}`;
    return d;
  }, [cols, rows]);
  const hidden = sweep === "up" ? "inset(100% 0 0 0)" : "inset(0 100% 0 0)";
  const W = cols + B * 2;
  const H = rows + B * 2;
  return (
    <svg ref={ref} role="img" aria-label={label} viewBox={`0 0 ${W} ${H}`} className="block w-full" shapeRendering="crispEdges">
      <rect width={W} height={H} fill="var(--mn-frame)" />
      <g transform={`translate(${B} ${B})`}>
        <rect width={cols} height={rows} fill="var(--mn-paper)" />
        <g
          style={{
            clipPath: active ? "inset(0 0 0 0)" : hidden,
            transition: `clip-path 1400ms steps(${sweep === "up" ? rows : cols})`,
          }}
        >
          <rect width={cols} height={rows} fill="transparent" />
          {strips.map((s, i) => (
            <rect key={i} x={s.x} y={s.y} width={s.w + 0.02} height={1.02} fill={s.c === INK ? "var(--mn-ink)" : tone(s.c)} />
          ))}
        </g>
        <path d={lines} fill="none" stroke="var(--mn-ink)" strokeWidth={1} strokeOpacity={0.12} style={HAIR} />
      </g>
      {[
        [B / 2, B / 2],
        [W - B / 2, B / 2],
        [B / 2, H - B / 2],
        [W - B / 2, H - B / 2],
      ].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r={B * 0.62} fill="var(--mn-pin)" shapeRendering="auto" />
      ))}
    </svg>
  );
}
