"use client";

import { useRef } from "react";
import { bezierEase, clamp01 } from "./bezier";
import { TONES } from "./tones";
import type { AnimSetting } from "./types";
import { useLoop } from "./use-loop";

const PILE = 3; // cards on the pile
const POOL = PILE + 2;

/**
 * A continuous queue: every step the top card leaves upward while a new one lands underneath,
 * each move starting before the last one ends, so the motion never stops.
 */
export function StackPreview({ setting }: { setting: AnimSetting }) {
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const ease = bezierEase(setting.bezier);
  const gap = setting.seconds * 0.66;
  useLoop((t) => {
    const top = Math.floor(t / gap);
    const used = new Set<number>();
    for (let k = top - POOL + 1; k <= top; k++) {
      const slot = ((k % POOL) + POOL) % POOL;
      const el = cards.current[slot];
      if (!el) continue;
      const landed = ease(clamp01((t - k * gap) / setting.seconds));
      const gone = ease(clamp01((t - (k + PILE) * gap) / setting.seconds));
      const y = (1 - landed) * 120 - gone * 120;
      const rot = ((((k * 37) % 9) + 9) % 9) - 4;
      el.style.transform = `translate(-50%, calc(-50% + ${y}%)) rotate(${rot}deg)`;
      el.style.zIndex = String(100000 - k);
      el.style.background = TONES[((k % 7) + 7) % 7];
      el.style.visibility = gone >= 1 ? "hidden" : "visible";
      used.add(slot);
    }
    cards.current.forEach((el, i) => el && !used.has(i) && (el.style.visibility = "hidden"));
  }, 0);
  return (
    <div className="relative size-full overflow-hidden" aria-hidden>
      {Array.from({ length: POOL }, (_, i) => (
        <div key={i} ref={(el) => void (cards.current[i] = el)} className="absolute top-1/2 left-1/2 aspect-4/5 h-3/4 border border-border" />
      ))}
    </div>
  );
}
