"use client";

import { useEffect, useRef } from "react";
import { FRAME_MS } from "@/lib/motion-now/frames";

const CELL = 14;
const KEEP = 7;

/**
 * A short trail of black squares behind the pointer, snapped to a 14 px grid and redrawn at
 * 12 fps: the newest is full size, older ones shrink away. Mouse and pen only (no touch),
 * and off under reduced motion. Drawn on a fixed canvas that never takes pointer events.
 */
export function PixelTrail() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !matchMedia("(pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const trail: { x: number; y: number }[] = [];
    let last = 0;
    let raf = 0;
    let target: { x: number; y: number } | null = null;
    const ink = getComputedStyle(canvas).color;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "touch") target = { x: Math.floor(e.clientX / CELL) * CELL, y: Math.floor(e.clientY / CELL) * CELL };
    };
    const draw = (t: number) => {
      raf = requestAnimationFrame(draw);
      if (t - last < FRAME_MS) return;
      last = t;
      const dpr = devicePixelRatio || 1;
      if (canvas.width !== innerWidth * dpr || canvas.height !== innerHeight * dpr) {
        canvas.width = innerWidth * dpr;
        canvas.height = innerHeight * dpr;
      }
      const head = trail[0];
      if (target && (!head || head.x !== target.x || head.y !== target.y)) trail.unshift(target);
      else trail.pop();
      trail.length = Math.min(trail.length, KEEP);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ctx.fillStyle = ink;
      trail.forEach((p, i) => {
        const s = Math.max(2, CELL * 0.6 * (1 - i / KEEP));
        ctx.fillRect(p.x + (CELL - s) / 2, p.y + (CELL - s) / 2, s, s);
      });
    };
    addEventListener("pointermove", move, { passive: true });
    raf = requestAnimationFrame(draw);
    return () => {
      removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
  }, []);
  return <canvas ref={ref} aria-hidden data-capture-hide className="pointer-events-none fixed inset-0 z-40 size-full text-(--mn-ink)" />;
}
