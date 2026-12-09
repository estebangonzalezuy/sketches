"use client";

import { useRef } from "react";
import { rosette } from "../rosette";
import { useInView } from "./use-in-view";

const R = rosette(3);
/** Petal tones: the pair's squares, paper, and the pair's field. */
const TONES = ["var(--mn-sq)", "var(--mn-paper)", "var(--mn-bg)"];

/**
 * The spiral rosette: rings of outlined petals, each with a tick, opening from the
 * outside in when in view, then turning slowly. Decorative.
 */
export function SpiralRosette({ className = "" }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const active = useInView(ref, 0.2);
  return (
    <svg ref={ref} aria-hidden viewBox="0 0 100 100" className={`overflow-visible ${className}`}>
      <g className={active ? "mn-spin" : ""}>
        {R.petals.map((p, i) => (
          <g
            key={i}
            className="transition-transform duration-700"
            style={{ transformBox: "fill-box", transformOrigin: "center", transform: active ? "scale(1)" : "scale(0)", transitionDelay: `${i * 28}ms` }}
          >
            <circle cx={p.x} cy={p.y} r={p.r} fill={TONES[p.tone]} stroke="currentColor" strokeWidth={0.45} />
            <line x1={p.tick[0]} y1={p.tick[1]} x2={p.tick[2]} y2={p.tick[3]} stroke="currentColor" strokeWidth={1.7} strokeLinecap="butt" />
            <line x1={p.tick[0]} y1={p.tick[1]} x2={p.tick[2]} y2={p.tick[3]} stroke="var(--mn-paper)" strokeWidth={0.9} strokeLinecap="butt" />
          </g>
        ))}
        <circle cx={R.core.x} cy={R.core.y} r={R.core.r} fill="var(--mn-paper)" stroke="currentColor" strokeWidth={0.45} />
      </g>
    </svg>
  );
}
