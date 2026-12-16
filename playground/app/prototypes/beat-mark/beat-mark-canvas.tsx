"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";
import { readCanvasColors, type CanvasColors } from "./canvas-colors";
import { LABELS, PILL, STILL_TIME, T, VIEW } from "./data";
import { drawScene } from "./draw";
import type { Fonts } from "./draw-tile";
import { quantize } from "./easing";
import { scene } from "./timeline";
import type { Settings } from "./types";
import { useReducedMotion } from "./use-reduced-motion";

/**
 * Plays the timeline on a canvas. Time and settings live in refs, so moving a slider never
 * restarts the loop. Under prefers-reduced-motion it shows one still frame.
 */
export function BeatMarkCanvas({ settings, playing, restartKey }: { settings: Settings; playing: boolean; restartKey: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const settingsRef = useRef(settings);
  const playingRef = useRef(playing);
  const timeRef = useRef(0);
  const redrawRef = useRef<() => void>(() => {});
  const { resolvedTheme } = useTheme();
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    settingsRef.current = settings;
    playingRef.current = playing;
    redrawRef.current();
  }, [settings, playing]);

  useEffect(() => {
    timeRef.current = 0;
    redrawRef.current();
  }, [restartKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const family = getComputedStyle(canvas).fontFamily || "sans-serif";
    const fonts: Fonts = { bold: family, regular: family };
    let colors: CanvasColors = readCanvasColors(settingsRef.current.colors);
    let widths: number[] = [];
    let unit = 1;
    let frame = 0;
    let last = performance.now();

    const measure = () => {
      ctx.save();
      ctx.font = `500 ${PILL.font}px ${fonts.regular}`;
      widths = LABELS.map((l) => ctx.measureText(l).width);
      ctx.restore();
    };

    const paint = () => {
      const s = settingsRef.current;
      if (s.colors.join() !== colors.tiles.join()) colors = readCanvasColors(s.colors);
      const t = reducedMotion ? STILL_TIME : quantize(timeRef.current, Number(s.fps));
      ctx.setTransform(unit, 0, 0, unit, 0, 0);
      drawScene(ctx, scene(t, widths), colors, fonts, unit);
    };
    redrawRef.current = paint;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const px = Math.max(1, Math.round(rect.width * dpr));
      if (canvas.width !== px || canvas.height !== px) {
        canvas.width = px;
        canvas.height = px;
      }
      unit = px / VIEW;
      paint();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    measure();
    resize();
    document.fonts?.ready.then(() => {
      measure();
      paint();
    });

    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (playingRef.current) {
        timeRef.current = (timeRef.current + dt * settingsRef.current.speed) % T.end;
        paint();
      }
      frame = requestAnimationFrame(loop);
    };
    if (!reducedMotion) frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
    // resolvedTheme restarts drawing so the canvas picks up the new token colors.
  }, [reducedMotion, resolvedTheme]);

  return (
    <canvas
      ref={canvasRef}
      aria-label="Beat mark animation"
      role="img"
      className="aspect-square w-full rounded-xl border border-border bg-background font-sans"
    />
  );
}
