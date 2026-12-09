"use client";

import { useEffect, useRef } from "react";
import { coverSquares, createRng, type CoverSquare } from "./grid-layout";
import { useReducedMotion } from "./use-reduced-motion";

const FILL_MS = 2600;
const POP = 0.06; // share of the fill time a square takes to grow in
const SHIFT_MS = 1100; // after the fill, one participant moves every so often: a living "now"

/**
 * The cover's grid filling up: one square per `squareValue` respondents, snapped to the
 * blueprint module, each in one of the moodboard colours (--mn-mix). Later squares
 * overlap earlier ones: many different participants making one picture.
 */
export function CoverCanvas({ count, label }: { count: number; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let squares: CoverSquare[] = [];
    let mod = 24;
    let cols = 1;
    let rows = 1;
    let frame = 0;
    let t0 = performance.now();
    let lastShift = 0;
    const rng = createRng(11);
    const moved = new Map<number, number>(); // square → time it moved
    const style = getComputedStyle(canvas);
    const mix = style.getPropertyValue("--mn-mix").split(",").map((c) => c.trim()).filter(Boolean);
    const colors = mix.length ? mix : [style.color];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      mod = parseFloat(getComputedStyle(canvas).getPropertyValue("--mn-module")) || 24;
      cols = Math.max(4, Math.floor(rect.width / mod));
      rows = Math.max(4, Math.floor(rect.height / mod));
      squares = coverSquares(count, cols, rows);
    };

    const draw = (now: number) => {
      const p = reduced ? 1 + POP : (now - t0) / FILL_MS;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      squares.forEach((q, i) => {
        let k = Math.min(1, Math.max(0, (p - q.t * (1 - POP)) / POP));
        const m = moved.get(i);
        if (m !== undefined) k = Math.min(k, Math.min(1, (now - m) / 500));
        if (k <= 0) return;
        const e = 1 - Math.pow(1 - k, 3);
        const size = q.s * mod * e;
        const cx = (q.x + q.s / 2) * mod;
        const cy = (q.y + q.s / 2) * mod;
        ctx.fillStyle = colors[i % colors.length];
        ctx.fillRect(cx - size / 2, cy - size / 2, size, size);
      });
    };

    const loop = (now: number) => {
      draw(now);
      if (now - t0 > FILL_MS && now - lastShift > SHIFT_MS) {
        lastShift = now;
        const i = Math.floor(rng() * squares.length);
        const q = squares[i];
        squares[i] = { ...q, x: Math.floor(rng() * (cols - q.s + 1)), y: Math.floor(rng() * (rows - q.s + 1)) };
        moved.set(i, now);
      }
      frame = requestAnimationFrame(loop);
    };

    const observer = new ResizeObserver(() => {
      resize();
      if (reduced) draw(performance.now());
    });
    observer.observe(canvas);
    resize();
    t0 = performance.now();
    if (reduced) draw(t0);
    else frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [count, reduced]);

  return <canvas ref={ref} role="img" aria-label={label} className="block size-full" />;
}
