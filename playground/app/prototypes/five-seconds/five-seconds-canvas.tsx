"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";
import { readPalette } from "./canvas-colors";
import { LOOP, VIEW } from "./data";
import { quantize } from "./easing";
import { PIECE_DRAW } from "./pieces";
import type { Fonts, Palette } from "./types";
import { useReducedMotion } from "./use-reduced-motion";

export type CanvasSettings = { piece: string; speed: number; fps: string; colors: string[] };

/**
 * Loops the chosen piece. Time and settings live in refs, so sliders never restart the loop;
 * switching piece or pressing Restart starts it from 0. Reduced motion shows one still.
 */
export function FiveSecondsCanvas({
  settings,
  playing,
  restartKey,
}: {
  settings: CanvasSettings;
  playing: boolean;
  restartKey: number;
}) {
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
  }, [restartKey, settings.piece]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const fonts: Fonts = { mono: getComputedStyle(canvas).fontFamily || "monospace" };
    let palette: Palette = readPalette(settingsRef.current.colors);
    let unit = 1;
    let frame = 0;
    let last = performance.now();

    const paint = () => {
      const s = settingsRef.current;
      if (s.colors.join() !== palette.c.join()) palette = readPalette(s.colors);
      const piece = PIECE_DRAW[s.piece] ?? PIECE_DRAW.rosette;
      const t = reducedMotion ? piece.still : quantize(timeRef.current, Number(s.fps));
      ctx.setTransform(unit, 0, 0, unit, 0, 0);
      ctx.save();
      piece.draw(ctx, t, palette, fonts);
      ctx.restore();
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
    resize();
    document.fonts?.ready.then(paint);

    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (playingRef.current) {
        timeRef.current = (timeRef.current + dt * settingsRef.current.speed) % LOOP;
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
      aria-label={`${settings.piece} animation`}
      role="img"
      className="aspect-square w-full rounded-xl border border-border bg-background font-mono"
    />
  );
}
