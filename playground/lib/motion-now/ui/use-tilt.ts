"use client";

import { useEffect, type RefObject } from "react";
import { useReducedMotion } from "./use-reduced-motion";

/**
 * Leans an element toward the pointer in 3D, eased: writes the transform straight to the
 * element (no re-render). Touch: a tap gives a short lean toward the finger. Off under
 * reduced motion.
 */
export function useTilt(ref: RefObject<HTMLElement | null>, max = 10) {
  const reduced = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    el.style.transition = "transform 700ms var(--ease-out-smooth)";
    const lean = (e: PointerEvent) => {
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
  }, [ref, reduced, max]);
}
