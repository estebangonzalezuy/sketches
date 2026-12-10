"use client";

import { useRef } from "react";
import { flower } from "../flower-geometry";
import { frameDelay } from "../frames";
import { useInView } from "./use-in-view";

const F = flower();
/** vector-effect is not inherited, so every shape carries it: 1 px whatever the scale. */
const HAIR_STYLE = { vectorEffect: "non-scaling-stroke" } as const;

/**
 * The flower as an SVG group in a 100×100 box. Its lines are the same 1 px hairlines as
 * the grid behind it (non-scaling stroke), always in black ink. Parts fade in from the outside in; ticks,
 * squares and centre circles fill with paper. `wire` leaves them unfilled.
 */
export function FlowerMarks({ active, wire = false, delay = 0 }: { active: boolean; wire?: boolean; delay?: number }) {
  const show = (i: number) => ({ ...HAIR_STYLE, opacity: active ? 1 : 0, transition: "opacity 700ms var(--mn-f700)", transitionDelay: `${frameDelay(delay + i)}ms` });
  const fill = wire ? "none" : "var(--mn-paper)";
  return (
    <g stroke="var(--mn-ink)" strokeWidth={1}>
      <path d={F.outer} fill="none" style={show(0)} />
      <path d={F.inner} fill="none" style={show(120)} />
      <circle cx={F.ring.x} cy={F.ring.y} r={F.ring.r} fill="none" style={show(240)} />
      {F.ticks.map((d, i) => (
        <path key={d} d={d} fill={fill} style={show(360 + i * 25)} />
      ))}
      {F.squares.map((q, i) => (
        <rect key={i} x={q.x - q.s / 2} y={q.y - q.s / 2} width={q.s} height={q.s} fill={fill} style={show(360 + i * 25)} />
      ))}
      {F.cluster.map((c, i) => (
        <circle key={i} cx={c.x} cy={c.y} r={c.r} fill={fill} style={show(700 + i * 50)} />
      ))}
    </g>
  );
}

/** Standalone flower that appears when it scrolls into view. */
export function Flower({ className = "", wire = false }: { className?: string; wire?: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  const active = useInView(ref, 0.2);
  return (
    <svg ref={ref} aria-hidden viewBox="0 0 100 100" className={`overflow-visible ${className}`}>
      <FlowerMarks active={active} wire={wire} />
    </svg>
  );
}
