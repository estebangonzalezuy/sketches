"use client";

import { useRef } from "react";
import type { Bezier } from "./types";

const PAD_X = 0.08;
const MIN_Y = -0.4;
const MAX_Y = 1.4;
const clampY = (v: number) => Math.min(1.5, Math.max(-0.5, v));
const r2 = (v: number) => Math.round(v * 100) / 100;

/** A cubic-bezier graph with two draggable control points (y may leave the box to overshoot). */
export function CurveEditor({ bezier, onChange, label }: { bezier: Bezier; onChange: (b: Bezier) => void; label: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const dragging = useRef<0 | 1 | null>(null);
  const [x1, y1, x2, y2] = bezier;

  function toUnit(e: React.PointerEvent) {
    const ctm = svg.current?.getScreenCTM();
    if (!ctm) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    return { x: r2(Math.min(1, Math.max(0, p.x))), y: r2(clampY(1 - p.y)) };
  }
  function move(e: React.PointerEvent) {
    if (dragging.current === null) return;
    const p = toUnit(e);
    if (!p) return;
    onChange(dragging.current === 0 ? [p.x, p.y, x2, y2] : [x1, y1, p.x, p.y]);
  }
  function grab(i: 0 | 1) {
    return (e: React.PointerEvent) => {
      dragging.current = i;
      svg.current?.setPointerCapture(e.pointerId);
    };
  }
  const handle = (i: 0 | 1, x: number, y: number) => (
    <g key={i}>
      <line x1={i ? 1 : 0} y1={i ? 0 : 1} x2={x} y2={1 - y} className="stroke-muted-foreground" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
      <circle cx={x} cy={1 - y} r={0.035} className="fill-primary" />
      <circle cx={x} cy={1 - y} r={0.17} className="cursor-grab fill-transparent" onPointerDown={grab(i)} aria-label={`${label} point ${i + 1}`} />
    </g>
  );

  return (
    <svg
      ref={svg}
      viewBox={`${-PAD_X} ${1 - MAX_Y} ${1 + 2 * PAD_X} ${MAX_Y - MIN_Y}`}
      className="h-64 w-auto touch-none select-none sm:h-72"
      onPointerMove={move}
      onPointerUp={() => (dragging.current = null)}
      onPointerCancel={() => (dragging.current = null)}
      role="img"
      aria-label={`${label} curve`}
    >
      <rect x={0} y={0} width={1} height={1} className="fill-muted stroke-border" strokeWidth={1} vectorEffect="non-scaling-stroke" />
      <line x1={0} y1={1} x2={1} y2={0} className="stroke-border" strokeDasharray="4 4" strokeWidth={1} vectorEffect="non-scaling-stroke" />
      <path d={`M0 1 C ${x1} ${1 - y1} ${x2} ${1 - y2} 1 0`} className="fill-none stroke-foreground" strokeWidth={2.5} vectorEffect="non-scaling-stroke" />
      {handle(0, x1, y1)}
      {handle(1, x2, y2)}
    </svg>
  );
}
