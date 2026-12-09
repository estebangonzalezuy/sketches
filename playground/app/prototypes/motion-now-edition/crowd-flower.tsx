"use client";

import { useMemo, useRef } from "react";
import { flower } from "@/lib/motion-now/flower-geometry";
import type { Share } from "@/lib/motion-now/types";
import { sectorTones, sunflower, sunflowerDot } from "@/lib/motion-now/units";
import { tone } from "@/lib/motion-now/ui/tone";
import { useInView } from "@/lib/motion-now/ui/use-in-view";

const RADIUS = 36;
const OUTLINE = flower().outer;
const HAIR = { vectorEffect: "non-scaling-stroke" } as const;

/**
 * The crowd: one dot per ten respondents, laid out as a sunflower inside the brand's
 * scalloped outline. Dots grow in from the centre once; picking another question
 * recolours them in a sweep, sorted into petals by answer. Pointing at a dot (or tapping)
 * focuses its answer.
 */
export function CrowdFlower({
  count,
  list,
  label,
  focus,
  onFocus,
}: {
  count: number;
  list: Share[];
  label: string;
  focus: number | null;
  onFocus: (i: number | null) => void;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const active = useInView(ref, 0.2);
  const points = useMemo(() => sunflower(count, RADIUS), [count]);
  const r = sunflowerDot(count, RADIUS) / 2;
  const { tones, sweep } = sectorTones(points, list);
  return (
    <svg
      ref={ref}
      role="img"
      aria-label={label}
      viewBox="0 0 100 100"
      className="block w-full touch-manipulation overflow-visible"
      onPointerLeave={(e) => e.pointerType === "mouse" && onFocus(null)}
    >
      <path d={OUTLINE} fill="none" stroke="currentColor" strokeWidth={1} style={{ ...HAIR, opacity: active ? 1 : 0, transition: "opacity 900ms" }} />
      <circle cx={50} cy={50} r={RADIUS + 2.5} fill="none" stroke="currentColor" strokeWidth={1} style={{ ...HAIR, opacity: active ? 0.5 : 0, transition: "opacity 900ms 200ms" }} />
      {points.map((p, i) => (
        <circle
          key={i}
          cx={p.x}
          cy={p.y}
          r={r}
          onPointerEnter={(e) => e.pointerType === "mouse" && onFocus(tones[i])}
          onClick={() => onFocus(focus === tones[i] ? null : tones[i])}
          style={{
            opacity: focus === null || focus === tones[i] ? 1 : 0.2,
            fill: tone(tones[i]),
            transformBox: "fill-box",
            transformOrigin: "center",
            transform: active ? "scale(1)" : "scale(0)",
            transition: `transform 900ms var(--ease-out-smooth) ${i * 6}ms, fill 700ms var(--ease-out-smooth) ${sweep[i] * 500}ms, opacity 350ms var(--ease-out-smooth)`,
          }}
        />
      ))}
    </svg>
  );
}
