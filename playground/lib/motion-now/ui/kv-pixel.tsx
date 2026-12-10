"use client";

import { useEffect, useRef } from "react";
import { construct, type Pen } from "../kv-construct";
import type { MotifKind } from "../kv-motif";
import { boxOf, progress, rectStroke, strokesOf, timeline, type Box, type Stroke } from "../kv-outline";
import { motifShapes, paint, paintMotif, snap, type Inks } from "../kv-paint";
import { repaint } from "../poster-layout";
import { scene } from "../kv-scene";
import { readInks, toRgb } from "./read-inks";
import { useReducedMotion } from "./use-reduced-motion";
import { useTilt } from "./use-tilt";

const SIZE = 120;
/** The construction steps at 12 frames per second, like hand-made stop motion. */
const FPS = 12;
const NONE: string[][] = [];
const TURN_MS = 700;
type El = { box: Box; strokes: Stroke[]; block: number | null; note?: string[] };

/**
 * A pixel illustration built like a kv-posters Construct: each colour block, then the
 * motif, gets a dashed box with its size, typed notes (the chapter's questions), outlines
 * drawing on with anchors and handles (in 12 fps steps), then snaps in while the marks fade:
 * blocks as pixels, the motif crisp. Then the motif turns slowly. Blocks are coloured by the answer shares. Leans toward the pointer,
 * or with `cells`: pointing at (or tapping) a module cell paints, repaints or clears it instead.
 * With `turn`, a click or tap turns the motif a further 30°, eased in and out.
 */
export function KvPixel({ pcts, seed, kind, notes = NONE, cells = false, turn = false, className = "" }: { pcts: number[]; seed: number; kind: MotifKind; notes?: string[][]; cells?: boolean; turn?: boolean; className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const pix = useRef<HTMLCanvasElement>(null);
  const vec = useRef<HTMLCanvasElement>(null);
  const over = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  useTilt(wrap, 10, !cells);

  // props arrive as fresh arrays from the server; restart only when their content changes
  const sig = JSON.stringify([pcts, seed, kind, notes, cells, turn]);

  useEffect(() => {
    const [pcts, seed, kind, notes, cells, turn] = JSON.parse(sig) as [number[], number, MotifKind, string[][], boolean, boolean];
    const el = wrap.current;
    const pc = pix.current?.getContext("2d", { willReadFrequently: true });
    const oc = over.current?.getContext("2d");
    const vc = vec.current?.getContext("2d");
    if (!el || !pc || !oc || !vc) return;
    const sc = scene(pcts, seed, kind, SIZE);
    const lc = document.createElement("canvas").getContext("2d")!;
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
    // painted cells (module grid): "x,y" → tone index, or null for cleared to the paper
    const painted = new Map<string, number | null>();
    let built = false;
    // `turn`: whole 30° steps done, and when the current one started (ms, 0 = none running)
    let turns = 0;
    let turnAt = 0;

    let raf = 0;
    let visible = false;
    let elapsed = reduced ? tl.total + 0.001 : 0;
    let last = 0;
    let key = "";
    let vkey = "";
    const frame = (now: number) => {
      if (last) elapsed += Math.min(0.1, (now - last) / 1000);
      last = now;
      // everything moves in 12 fps steps, the slow turn after the build too
      const t = Math.floor(elapsed * FPS) / FPS;
      const ks = els.map((_, i) => progress(t, tl.starts[i], tl.durs[i]));
      const after = Math.max(0, t - tl.total);
      // the turn steps at 12 fps like everything else
      const u0 = turnAt ? Math.min(1, (Math.floor(((now - turnAt) / 1000) * FPS) / FPS) * (1000 / TURN_MS)) : 0;
      const eased = u0 < 0.5 ? 4 * u0 ** 3 : 1 - (-2 * u0 + 2) ** 3 / 2;
      if (u0 === 1) { turns++; turnAt = 0; }
      const kick = ((turns + (turnAt ? eased : 0)) * Math.PI) / 6;
      const spin = (reduced ? 0 : 0.12 * (after - (1 - Math.exp(-after)))) + kick;
      const state = {
        lines: Math.min(1, t / 1.4),
        blocks: sc.blocks.map((_, i) => {
          const at = els.findIndex((e) => e.block === i);
          return at >= 0 && ks[at] >= 0.55;
        }),
      };
      built = state.blocks.every((b, i) => b || sc.tones[i] === null);
      const k = `${state.lines.toFixed(2)}${state.blocks.join()}${[...painted].join()}`;
      if (k !== key) {
        key = k;
        paint(pc, sc, inks, state);
        for (const [c, tone] of painted) {
          const [x, y] = c.split(",").map(Number);
          pc.fillStyle = tone === null ? inks.bg : inks.tones[tone % inks.tones.length];
          pc.fillRect(x * u, y * u, u, u);
        }
        snap(pc, SIZE, palette);
      }
      const W = over.current!.width;
      const motif = ks[ks.length - 1] >= 0.55;
      const vk = `${W}${motif}${spin.toFixed(4)}`;
      if (vk !== vkey) {
        vkey = vk;
        if (motif) paintMotif(vc, lc, sc, inks, spin, W / SIZE, W / el.clientWidth || 1);
        else vc.clearRect(0, 0, W, W);
      }
      oc.clearRect(0, 0, W, W);
      const dpr = W / el.clientWidth || 1;
      const pen: Pen = { ink: inks.fg, paper: inks.bg, z: W / SIZE, lw: dpr, font: '"MN Archivo Narrow", sans-serif' };
      els.forEach((e, i) => {
        if (ks[i] > 0 && ks[i] < 1) construct(oc, e.box, e.strokes, ks[i], e.block === null ? { ...pen, ink: inks.flower } : pen, e.note);
      });
      if (visible && !reduced) raf = requestAnimationFrame(frame);
    };
    const resize = () => {
      const W = Math.round(el.clientWidth * Math.min(2, window.devicePixelRatio || 1));
      for (const c of [over.current, vec.current, lc.canvas]) if (c && c.width !== W) c.width = c.height = W;
      vkey = "";
    };
    const toneAt = (x: number, y: number) => {
      const i = sc.blocks.findIndex((b) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h);
      return i >= 0 ? sc.tones[i] : null;
    };
    let lastCell = "";
    const poke = (e: PointerEvent) => {
      if (!built) return;
      const r = el.getBoundingClientRect();
      const x = Math.floor(((e.clientX - r.left) / r.width) * sc.modules);
      const y = Math.floor(((e.clientY - r.top) / r.height) * sc.modules);
      const c = `${x},${y}`;
      if (c === lastCell || x < 0 || y < 0 || x >= sc.modules || y >= sc.modules) return;
      lastCell = c;
      const now = painted.has(c) ? (painted.get(c) as number | null) : toneAt(x, y);
      painted.set(c, repaint(now, inks.tones.length, Math.random(), Math.random()));
      if (!visible || reduced) frame(performance.now());
    };
    if (cells) {
      el.addEventListener("pointermove", poke);
      el.addEventListener("pointerdown", poke);
    }
    const twist = () => {
      if (!built) return;
      if (turnAt) turns++; // a click mid-turn finishes the last one and starts the next
      if (reduced) { turns++; frame(performance.now()); return; }
      turnAt = performance.now();
      if (!visible) frame(turnAt);
    };
    if (turn) el.addEventListener("click", twist);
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
      el.removeEventListener("pointermove", poke);
      el.removeEventListener("pointerdown", poke);
      el.removeEventListener("click", twist);
      io.disconnect();
      ro.disconnect();
    };
  }, [sig, reduced]);

  return (
    <div ref={wrap} aria-hidden className={`relative aspect-square will-change-transform ${className}`}>
      <canvas ref={pix} width={SIZE} height={SIZE} className="absolute inset-0 size-full [image-rendering:pixelated]" />
      <canvas ref={vec} className="pointer-events-none absolute inset-0 size-full" />
      <canvas ref={over} className="pointer-events-none absolute inset-0 size-full" />
    </div>
  );
}
