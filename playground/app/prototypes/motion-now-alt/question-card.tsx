"use client";

import { useRef } from "react";
import { formatNumber, lead, shares } from "@/lib/motion-now/survey";
import type { Question } from "@/lib/motion-now/types";
import { CountUp } from "@/lib/motion-now/ui/count-up";
import { Handles } from "@/lib/motion-now/ui/handles";
import { PixelChart } from "@/lib/motion-now/ui/pixel-chart";
import { useInView } from "@/lib/motion-now/ui/use-in-view";
import { HoverWords } from "./hover-words";
import { Specks } from "./specks";
import { pickHighlight } from "./highlight";
import { useTapToggle } from "./use-tap-toggle";

/**
 * One survey question as a sheet on the section colour in the bento grid: label slug, the question as
 * asked, the lead answer counting up (with selection handles), and the pixel chart,
 * one colour per answer. ALT: specks, a highlight on the number, words that take colour,
 * an answer that inverts (alt.css).
 */
export function QuestionCard({ q, index, total, className = "" }: { q: Question; index: number; total: number; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  const active = useInView(ref, 0.25);
  const list = shares(q);
  const top = lead(list);
  const tap = useTapToggle();

  return (
    <article
      ref={ref}
      {...tap}
      onPointerUp={(e) => {
        tap.onPointerUp(e);
        if (e.pointerType === "touch") pickHighlight(e.currentTarget.querySelector<HTMLElement>(".mn-hl"));
      }}
      className={`relative flex flex-col gap-6 border-t border-current pt-5 pb-8 ${className}`}>
      <div className="mn-label flex justify-between gap-3">
        <span>
          {q.id.toUpperCase()} / {String(total).padStart(2, "0")}
        </span>
        <span>
          n = {formatNumber(q.n)}
          {q.multi ? " · multiple answers" : ""}
        </span>
      </div>
      <h3 className="mn-headline max-w-[22ch] text-balance">
        <HoverWords text={q.text} />
      </h3>
      {q.note && <p className="mn-body -mt-2 max-w-[44ch]">{q.note}</p>}
      {q.scale && (
        <p className="mn-body -mt-2">
          A scale from 1 to 5: 1 is {q.scale[0].toLowerCase()}, 5 is {q.scale[1].toLowerCase()}.
        </p>
      )}
      <div className="flex items-center gap-5 sm:gap-6">
        <span className="mn-number mn-hl relative px-1" onPointerEnter={(e) => pickHighlight(e.currentTarget)}>
          <CountUp value={top.pct} run={active} suffix="%" />
          <Handles />
        </span>
        <span className="mn-answer min-w-0 text-balance">{top.label}</span>
      </div>
      <Specks seed={q.id} count={2} />
      <div className="mt-auto">
        <PixelChart q={q} seed={index + 1} />
      </div>
    </article>
  );
}
