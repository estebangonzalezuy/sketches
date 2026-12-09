"use client";

import { useRef } from "react";
import { steppedRings } from "./grid-layout";
import { useInView } from "./use-in-view";

/**
 * A curve drawn with squares, like the stepped frames on the moodboard. Rings land from
 * the outside in when the shape scrolls into view. Decorative.
 */
export function SteppedShape({ n = 18, rings = 3, className = "" }: { n?: number; rings?: number; className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const active = useInView(ref, 0.2);
  const cells = steppedRings(n, rings);
  return (
    <svg ref={ref} aria-hidden viewBox={`0 0 ${n} ${n}`} className={className} shapeRendering="crispEdges">
      {cells.map((c) => (
        <rect
          key={`${c.x}-${c.y}`}
          x={c.x}
          y={c.y}
          width={1.02}
          height={1.02}
          className="fill-(--mn-sq) transition-opacity duration-500"
          style={{ opacity: active ? 1 : 0, transitionDelay: `${c.ring * 260 + ((c.x + c.y) % 7) * 30}ms` }}
        />
      ))}
    </svg>
  );
}
