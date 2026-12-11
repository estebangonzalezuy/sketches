"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/lib/motion-now/ui/use-reduced-motion";

/**
 * Calls `draw(seconds)` every animation frame. The latest `draw` is read through a ref, so
 * changing a curve never restarts the loop. Under reduced motion it draws `still` once
 * (and again whenever the settings change) instead of looping.
 */
export function useLoop(draw: (t: number) => void, still: number) {
  const reduced = useReducedMotion();
  const ref = useRef(draw);
  useEffect(() => {
    ref.current = draw;
    if (reduced) draw(still);
  });
  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      ref.current((now - t0) / 1000);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);
}
