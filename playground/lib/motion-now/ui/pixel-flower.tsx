"use client";

import { useRef } from "react";
import { pixelFlower } from "../pixel-flower";
import { useInView } from "./use-in-view";

const N = 41;
const CELLS = pixelFlower(N);

/**
 * The flower drawn with squares, as on a low-resolution screen. Cells light up from the
 * centre outward when in view. Lines in the pair's square colour, the centre in its type
 * colour. Decorative.
 */
export function PixelFlower({ className = "" }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const active = useInView(ref, 0.2);
  return (
    <svg ref={ref} aria-hidden viewBox={`0 0 ${N} ${N}`} className={className} shapeRendering="crispEdges">
      {CELLS.map((c) => (
        <rect
          key={`${c.x}-${c.y}`}
          x={c.x}
          y={c.y}
          width={1.02}
          height={1.02}
          className={c.kind === "core" ? "fill-(--mn-fg)" : "fill-(--mn-sq)"}
          style={{ opacity: active ? 1 : 0, transition: "opacity 400ms", transitionDelay: `${c.d * 1100}ms` }}
        />
      ))}
    </svg>
  );
}
