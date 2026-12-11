"use client";

import { useRef } from "react";
import { bezierEase, clamp01 } from "./bezier";
import { HOLD } from "./data";
import { TONES } from "./tones";
import type { AnimSetting } from "./types";
import { useLoop } from "./use-loop";

const SECTIONS = [5, 0, 6, 1, 4, 2]; // tone of each page section

/** A phone-shaped viewport scrolling section by section with the curve, cutting back to the top. */
export function ScrollPreview({ setting }: { setting: AnimSetting }) {
  const page = useRef<HTMLDivElement>(null);
  const ease = bezierEase(setting.bezier);
  useLoop((t) => {
    const step = setting.seconds + HOLD;
    const moves = SECTIONS.length - 1;
    const c = t % (moves * step + HOLD);
    const i = Math.min(moves - 1, Math.floor(c / step));
    const y = c >= moves * step ? moves : i + ease(clamp01((c - i * step) / setting.seconds));
    if (page.current) page.current.style.transform = `translateY(${(-y * 100) / SECTIONS.length}%)`;
  }, 0);
  return (
    <div className="mx-auto aspect-9/16 h-full overflow-hidden rounded-xl border border-border" aria-hidden>
      <div ref={page} style={{ height: `${SECTIONS.length * 100}%` }}>
        {SECTIONS.map((tone, i) => (
          <div key={i} className="flex flex-col gap-[6%] p-[10%]" style={{ height: `${100 / SECTIONS.length}%`, background: TONES[tone] }}>
            <div className="h-[18%] w-3/4 bg-current opacity-80" style={{ color: TONES[(tone + 3) % 7] }} />
            <div className="h-[8%] w-1/2 bg-current opacity-60" style={{ color: TONES[(tone + 3) % 7] }} />
            <div className="mt-auto h-[30%] w-full bg-current opacity-70" style={{ color: TONES[(tone + 5) % 7] }} />
          </div>
        ))}
      </div>
    </div>
  );
}
