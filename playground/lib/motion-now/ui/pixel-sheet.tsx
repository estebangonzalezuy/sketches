"use client";

import { useMemo, useRef, type PointerEvent } from "react";
import { columns, INK, type PixelGrid } from "../pixel-charts";
import { frameDelay } from "../frames";
import { tone } from "./tone";
import { useInView } from "./use-in-view";

const HAIR = { vectorEffect: "non-scaling-stroke" } as const;

/**
 * A chart straight on the section: a faint grid of cells and the answers painted as cells.
 * Columns grow in one after another (from the bottom, or from the centre line for `mirror`).
 * Pointing at a cell focuses its answer; the others fade back.
 */
export function PixelSheet({
  grid,
  label,
  mirror = false,
  focus,
  onFocus,
}: {
  grid: PixelGrid;
  label: string;
  mirror?: boolean;
  focus: number | null;
  onFocus: (c: number | null, touch: boolean) => void;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const active = useInView(ref, 0.25);
  const { cols, rows } = grid;
  const stacks = useMemo(() => columns(grid), [grid]);
  const lines = useMemo(() => {
    let d = "";
    for (let x = 0; x <= cols; x++) d += `M${x} 0V${rows}`;
    for (let y = 0; y <= rows; y++) d += `M0 ${y}H${cols}`;
    return d;
  }, [cols, rows]);
  const originY = mirror ? rows / 2 : rows;

  const pick = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * cols);
    const y = Math.floor(((e.clientY - r.top) / r.height) * rows);
    const c = grid.cells[y * cols + x];
    onFocus(c === undefined || c < 0 ? null : c, e.pointerType !== "mouse");
  };

  return (
    <svg
      ref={ref}
      role="img"
      aria-label={label}
      viewBox={`-0.5 -0.5 ${cols + 1} ${rows + 1}`}
      className="block w-full touch-manipulation overflow-visible"
      shapeRendering="crispEdges"
      onPointerMove={(e) => e.pointerType === "mouse" && pick(e)}
      onPointerDown={pick}
      onPointerLeave={(e) => e.pointerType === "mouse" && onFocus(null, false)}
    >
      <path d={lines} fill="none" stroke="currentColor" strokeWidth={1} strokeOpacity={0.14} style={HAIR} />
      {stacks.map((stack, x) => (
        <g
          key={x}
          style={{
            transformBox: "view-box",
            transformOrigin: `${x + 0.5}px ${originY + 0.5}px`,
            transform: active ? "scaleY(1)" : "scaleY(0)",
            transition: `transform 900ms var(--mn-f900) ${frameDelay(x * 22)}ms`,
          }}
        >
          {stack.map((s) => (
            <rect
              key={s.y}
              x={x}
              y={s.y}
              width={1.02}
              height={s.h + 0.02}
              fill={s.c === INK ? "var(--mn-fg)" : tone(s.c)}
              style={{ opacity: focus === null || s.c === focus || s.c === INK ? 1 : 0.22, transition: "opacity 350ms var(--mn-f350)" }}
            />
          ))}
        </g>
      ))}
    </svg>
  );
}
