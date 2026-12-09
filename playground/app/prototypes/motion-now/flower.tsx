"use client";

import { useRef } from "react";
import { flower } from "./flower-geometry";
import { useInView } from "./use-in-view";

const F = flower();

/**
 * The flower as an SVG group in a 100×100 box: lines in currentColor draw themselves,
 * then the ticks, squares and centre circles fill with paper. `wire` keeps it a drawing
 * (nothing filled): the state of everything not counted yet.
 */
export function FlowerMarks({ active, wire = false, delay = 0 }: { active: boolean; wire?: boolean; delay?: number }) {
  const line = { fill: "none", stroke: "currentColor", strokeWidth: 0.55, pathLength: 1, className: "mn-draw" };
  const draw = (i: number) => ({ strokeDashoffset: active ? 0 : 1, transitionDelay: `${delay + i * 80}ms` });
  const solid = (i: number) => ({
    fill: wire ? "none" : "var(--mn-paper)",
    stroke: "currentColor",
    strokeWidth: 0.55,
    className: "transition-opacity duration-700",
    style: { opacity: active ? 1 : 0, transitionDelay: `${delay + 450 + i * 30}ms` },
  });
  return (
    <g>
      <path d={F.outer} {...line} style={draw(0)} />
      <path d={F.inner} {...line} style={draw(1)} />
      <circle cx={F.ring.x} cy={F.ring.y} r={F.ring.r} {...line} style={draw(2)} />
      {F.ticks.map((d, i) => (
        <path key={d} d={d} {...solid(i)} />
      ))}
      {F.squares.map((q, i) => (
        <rect key={i} x={q.x - q.s / 2} y={q.y - q.s / 2} width={q.s} height={q.s} {...solid(i)} />
      ))}
      {F.cluster.map((c, i) => (
        <circle key={i} cx={c.x} cy={c.y} r={c.r} {...solid(12 + i)} />
      ))}
    </g>
  );
}

/** Standalone flower that starts drawing when it scrolls into view. */
export function Flower({ className = "", wire = false }: { className?: string; wire?: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  const active = useInView(ref, 0.2);
  return (
    <svg ref={ref} aria-hidden viewBox="0 0 100 100" className={`overflow-visible ${className}`}>
      <FlowerMarks active={active} wire={wire} />
    </svg>
  );
}
