"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { select } from "d3-selection";
import { zoom, zoomIdentity, type ZoomBehavior } from "d3-zoom";
import "d3-transition";
import { WORLD } from "./land";
import type { Place } from "./pins";

type View = { x: number; y: number; k: number; width: number; height: number };
const MAX = 400;

/** Pan and zoom for a box, plus `fit` to frame some places. `view` is null until measured. */
export function useMapZoom(ref: RefObject<HTMLDivElement | null>) {
  const behavior = useRef<ZoomBehavior<HTMLDivElement, unknown> | null>(null);
  const [view, setView] = useState<View | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const z = zoom<HTMLDivElement, unknown>()
      .extent(() => [[0, 0], [el.clientWidth, el.clientHeight]])
      .translateExtent([[0, 150], [WORLD, 720]])
      .on("zoom", (e) => {
        const { x, y, k } = e.transform;
        setView({ x, y, k, width: el.clientWidth, height: el.clientHeight });
      });
    behavior.current = z;
    const box = select(el);
    box.call(z).on("dblclick.zoom", null);
    let first = true;
    const observer = new ResizeObserver(() => {
      if (!el.clientWidth || !el.clientHeight) return;
      const k = Math.min(el.clientWidth / WORLD, el.clientHeight / 480);
      z.scaleExtent([k, MAX]);
      if (first) box.call(z.transform, zoomIdentity.translate(el.clientWidth / 2 - 500 * k, el.clientHeight / 2 - 410 * k).scale(k));
      else box.call(z.scaleBy, 1);
      first = false;
      setView((v) => v && { ...v, width: el.clientWidth, height: el.clientHeight });
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      box.interrupt().on(".zoom", null);
    };
  }, [ref]);

  const animate = useCallback(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return select(ref.current!).transition().duration(still ? 0 : 600);
  }, [ref]);

  const zoomBy = useCallback((f: number) => behavior.current && animate().call(behavior.current.scaleBy, f), [animate]);

  /** `visible` is the share of the height left free by a panel over the bottom. */
  const fit = useCallback(
    (places: Place[], maxK = 60, visible = 1) => {
      const el = ref.current;
      if (!el || !behavior.current || !places.length) return;
      const height = el.clientHeight * visible;
      const xs = places.map((p) => p.x);
      const ys = places.map((p) => p.y);
      const [l, r, t, b] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      const k = Math.min(maxK, (el.clientWidth - 140) / (r - l || 0.001), (height - 140) / (b - t || 0.001));
      const to = zoomIdentity
        .translate(el.clientWidth / 2, height / 2)
        .scale(Math.max(k, behavior.current.scaleExtent()[0]))
        .translate(-(l + r) / 2, -(t + b) / 2);
      animate().call(behavior.current.transform, to);
    },
    [animate, ref],
  );

  return { view, zoomBy, fit };
}
