"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { loadLand } from "./land";

type Props = { x: number; y: number; k: number; width: number; height: number };

/** The land outline. A canvas, so panning a detailed coastline stays smooth. */
export function MapLand({ x, y, k, width, height }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [land, setLand] = useState<Path2D | null>(null);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    let alive = true;
    loadLand().then((path) => alive && setLand(path), () => {});
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const [w, h] = [Math.round(width * dpr), Math.round(height * dpr)];
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (!land) return;
    ctx.setTransform(k * dpr, 0, 0, k * dpr, x * dpr, y * dpr);
    ctx.fillStyle = getComputedStyle(canvas).color;
    ctx.fill(land);
  }, [land, x, y, k, width, height, resolvedTheme]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 size-full text-muted" />;
}
