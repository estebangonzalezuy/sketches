"use client";

import { useEffect, type RefObject } from "react";
import { FRAME_MS } from "../frames";
import { useReducedMotion } from "./use-reduced-motion";

/**
 * Leans an element toward the pointer in 3D, eased and stepped at 12 fps: writes the transform straight to the
 * element (no re-render). Touch: a tap gives a short lean toward the finger. Off under
 * reduced motion.
 */
export function useTilt(ref: RefObject<HTMLElement | null>, max = 10, on = true) {
  const reduced = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced || !on) return;
    el.style.transition = "transform 700ms var(--mn-f700)";
    let last = 0;
    const lean = (e: PointerEvent) => {
      // a new lean at most once a frame (12 fps)
      if (e.timeStamp - last < FRAME_MS) return;
      last = e.timeStamp;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateY(${(x * max).toFixed(2)}deg) rotateX(${(-y * max).toFixed(2)}deg) scale(1.02)`;
    };
    const rest = () => {
      el.style.transform = "";
    };
    let timer = 0;
    const tap = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      lean(e);
      window.clearTimeout(timer);
      timer = window.setTimeout(rest, 600);
    };
    const move = (e: PointerEvent) => e.pointerType === "mouse" && lean(e);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", rest);
    el.addEventListener("pointerdown", tap);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", rest);
      el.removeEventListener("pointerdown", tap);
      window.clearTimeout(timer);
    };
  }, [ref, reduced, max, on]);
}
