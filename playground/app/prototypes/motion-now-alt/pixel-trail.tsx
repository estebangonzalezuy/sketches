"use client";

import { useEffect, useRef } from "react";
import { FRAME_MS } from "@/lib/motion-now/frames";

/** Chance per 12 fps frame (while the pointer moves) that a square turns up. */
const CHANCE = 0.22;
const SIDES = [6, 8, 10];

type Sq = { x: number; y: number; s: number; life: number };

/**
 * Now and then a small black square turns up somewhere on a ring around the pointer (never
 * under it), holds for a few frames at 12 fps and goes. Only while the pointer moves, mouse
 * and pen only (no touch), off under reduced motion. Drawn on a fixed canvas that never takes
 * pointer events.
 */
export function PixelTrail() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !matchMedia("(pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const squares: Sq[] = [];
    let last = 0;
    let raf = 0;
    let at: { x: number; y: number } | null = null;
    let moved = false;
    const ink = getComputedStyle(canvas).color;
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      at = { x: e.clientX, y: e.clientY };
      moved = true;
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
      for (const q of squares) q.life--;
      for (let i = squares.length - 1; i >= 0; i--) if (squares[i].life <= 0) squares.splice(i, 1);
      if (at && moved && Math.random() < CHANCE) {
        const a = Math.random() * Math.PI * 2;
        const r = 22 + Math.random() * 22;
        const s = SIDES[Math.floor(Math.random() * SIDES.length)];
        squares.push({ x: Math.round(at.x + Math.cos(a) * r - s / 2), y: Math.round(at.y + Math.sin(a) * r - s / 2), s, life: 2 + Math.floor(Math.random() * 4) });
      }
      moved = false;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ctx.fillStyle = ink;
      for (const q of squares) ctx.fillRect(q.x, q.y, q.s, q.s);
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
