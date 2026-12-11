"use client";

import { useEffect, useState } from "react";
import { FRAME_MS } from "@/lib/motion-now/frames";
import { useReducedMotion } from "@/lib/motion-now/ui/use-reduced-motion";
import { FIRST_LINE, WORDS } from "./data";
import { MorphLetter } from "./morph-letter";
import { frameAt, startFrame } from "./morph-timeline";

/**
 * The cover title: "Motion," stays, the second word is typed, tips over into 3D letter by
 * letter, falls flat, is deleted and replaced (morph-timeline.ts). Black throughout.
 * Reduced motion: the plain title.
 */
export function MorphTitle() {
  const reduced = useReducedMotion();
  const [frame, setFrame] = useState(() => startFrame(WORDS));

  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    let t0 = -1;
    const first = startFrame(WORDS);
    const tick = (now: number) => {
      if (t0 < 0) t0 = now;
      setFrame(first + Math.max(0, Math.floor((now - t0) / FRAME_MS)));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);

  const f = reduced ? frameAt(startFrame(WORDS), WORDS) : frameAt(frame, WORDS);
  return (
    <>
      <span className="block">{FIRST_LINE}</span>
      <span className="block whitespace-nowrap" style={{ paddingLeft: "0.9em" }}>
        {[...f.word.slice(0, f.shown)].map((ch, i) => (
          <MorphLetter key={`${f.word}-${i}`} word={f.word} index={i} char={ch} morph={f.morph[i]} />
        ))}
        {/* Holds the line's height while the word is empty. */}
        <span className="inline-block w-0">&#8203;</span>
        <span className="mn-morph-caret" style={{ visibility: f.caret && !reduced ? "visible" : "hidden" }} />
      </span>
    </>
  );
}
