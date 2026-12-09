"use client";

import { useEffect, useRef } from "react";
import { construct, type Pen } from "../kv-construct";
import type { MotifKind } from "../kv-motif";
import { boxOf, progress, rectStroke, strokesOf, timeline, type Box, type Stroke } from "../kv-outline";
import { motifShapes, paint, snap, type Inks } from "../kv-paint";
import { scene } from "../kv-scene";
import { readInks, toRgb } from "./read-inks";
import { useReducedMotion } from "./use-reduced-motion";
import { useTilt } from "./use-tilt";

const SIZE = 120;
const NONE: string[][] = [];
type El = { box: Box; strokes: Stroke[]; block: number | null; note?: string[] };

/**
 * A pixel illustration built like a kv-posters Construct: each colour block, then the
 * motif, gets a dashed box with its size, typed notes (the chapter's questions), outlines
 * drawing on with anchors and handles, then snaps in as pixels while the marks fade. Then
 * the motif turns slowly. Blocks are coloured by the answer shares. Leans toward the pointer.
 */
export function KvPixel({ pcts, seed, kind, notes = NONE, className = "" }: { pcts: number[]; seed: number; kind: MotifKind; notes?: string[][]; className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const pix = useRef<HTMLCanvasElement>(null);
  const over = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  useTilt(wrap);

  // props arrive as fresh arrays from the server; restart only when their content changes
  const sig = JSON.stringify([pcts, seed, kind, notes]);

  useEffect(() => {
    const [pcts, seed, kind, notes] = JSON.parse(sig) as [number[], number, MotifKind, string[][]];
    const el = wrap.current;
    const pc = pix.current?.getContext("2d", { willReadFrequently: true });
    const oc = over.current?.getContext("2d");
    if (!el || !pc || !oc) return;
    const sc = scene(pcts, seed, kind, SIZE);
    const layer = document.createElement("canvas");
    layer.width = layer.height = SIZE;
    const lc = layer.getContext("2d")!;
    const inks: Inks = readInks(el);
    const palette = [inks.bg, inks.line, inks.fg, inks.accent, ...inks.tones].map(toRgb);
    const u = SIZE / sc.modules;
    const order = sc.blocks.map((b, i) => ({ b, i })).filter(({ i }) => sc.tones[i] !== null);
    const byArea = [...order].sort((a, b) => b.b.w * b.b.h - a.b.w * a.b.h).map(({ i }) => i);
    const els: El[] = order.map(({ b, i }) => {
      const s = rectStroke(b.x * u, b.y * u, b.w * u, b.h * u);
      const rank = byArea.indexOf(i);
      return { box: boxOf([s]), strokes: [s], block: i, note: notes[rank] };
    });
    const ms = strokesOf(motifShapes(sc));
    els.push({ box: boxOf(ms), strokes: ms, block: null });
    const tl = timeline(els.length - 1);

    let raf = 0;
    let visible = false;
    let elapsed = reduced ? tl.total + 0.001 : 0;
    let last = 0;
    let key = "";
    const frame = (now: number) => {
      if (last) elapsed += Math.min(0.1, (now - last) / 1000);
      last = now;
      const t = elapsed;
      const ks = els.map((_, i) => progress(t, tl.starts[i], tl.durs[i]));
      const after = Math.max(0, t - tl.total);
      const spin = reduced ? 0 : 0.12 * (after - (1 - Math.exp(-after)));
      const state = {
        lines: Math.min(1, t / 1.4),
        blocks: sc.blocks.map((_, i) => {
          const at = els.findIndex((e) => e.block === i);
          return at >= 0 && ks[at] >= 0.55;
        }),
        motif: ks[ks.length - 1] >= 0.55,
        spin,
      };
      const k = `${state.lines.toFixed(2)}${state.blocks.join()}${state.motif}${spin.toFixed(3)}`;
      if (k !== key) {
        key = k;
        paint(pc, lc, sc, inks, state);
        snap(pc, SIZE, palette);
      }
      const W = over.current!.width;
      oc.clearRect(0, 0, W, W);
      const dpr = W / el.clientWidth || 1;
      const pen: Pen = { ink: inks.fg, paper: inks.bg, z: W / SIZE, lw: dpr, font: '"MN Archivo Narrow", sans-serif' };
      els.forEach((e, i) => {
        if (ks[i] > 0 && ks[i] < 1) construct(oc, e.box, e.strokes, ks[i], pen, e.note);
      });
      if (visible && !reduced) raf = requestAnimationFrame(frame);
    };
    const resize = () => {
      const W = Math.round(el.clientWidth * Math.min(2, window.devicePixelRatio || 1));
      if (over.current && over.current.width !== W) over.current.width = over.current.height = W;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(raf);
      last = 0;
      if (visible) raf = requestAnimationFrame(frame);
    }, { threshold: 0.2 });
    io.observe(el);
    // paint the empty sheet (or, under reduced motion, the finished picture) right away
    frame(performance.now());
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, [sig, reduced]);

  return (
    <div ref={wrap} aria-hidden className={`relative aspect-square will-change-transform ${className}`}>
      <canvas ref={pix} width={SIZE} height={SIZE} className="absolute inset-0 size-full [image-rendering:pixelated]" />
      <canvas ref={over} className="pointer-events-none absolute inset-0 size-full" />
    </div>
  );
}
