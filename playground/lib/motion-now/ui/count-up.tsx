"use client";

import { useEffect, useState } from "react";
import { formatNumber } from "../survey";
import { stepProgress } from "../frames";
import { useReducedMotion } from "./use-reduced-motion";

const DURATION = 1400;

/** A number that counts up from 0 once `run` turns true (instantly under reduced motion). */
export function CountUp({ value, run, suffix = "" }: { value: number; run: boolean; suffix?: string }) {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (!run || reduced) return;
    let frame = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = stepProgress(now - t0, DURATION); // 12 fps steps, never negative
      setShown(value * (1 - Math.pow(1 - p, 4)));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [run, reduced, value]);

  const n = reduced ? value : shown;
  return (
    <span aria-label={`${formatNumber(value)}${suffix}`}>
      <span aria-hidden>
        {formatNumber(n)}
        {suffix}
      </span>
    </span>
  );
}
