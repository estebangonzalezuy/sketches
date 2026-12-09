"use client";

import { useRef } from "react";
import { formatNumber, lead, shares } from "@/lib/motion-now/survey";
import type { Question } from "@/lib/motion-now/types";
import { CountUp } from "@/lib/motion-now/ui/count-up";
import { DotColumns } from "@/lib/motion-now/ui/dot-columns";
import { DotRows } from "@/lib/motion-now/ui/dot-rows";
import { DotWaffle } from "@/lib/motion-now/ui/dot-waffle";
import { Handles } from "@/lib/motion-now/ui/handles";
import { useInView } from "@/lib/motion-now/ui/use-in-view";

/**
 * One survey question as a cream sheet in the bento grid: label slug, the question as
 * asked, the lead answer counting up (with selection handles), and the chart of dots,
 * one colour per answer.
 */
export function QuestionCard({ q, index, total, className = "" }: { q: Question; index: number; total: number; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  const active = useInView(ref, 0.25);
  const list = shares(q);
  const top = lead(list);

  return (
    <article ref={ref} className={`mn-sheet mn-blueprint relative flex flex-col gap-6 p-5 sm:p-7 ${className}`}>
      <div className="mn-label flex justify-between gap-3">
        <span>
          {q.id.toUpperCase()} / {String(total).padStart(2, "0")}
        </span>
        <span>
          n = {formatNumber(q.n)}
          {q.multi ? " · multiple answers" : ""}
        </span>
      </div>
      <h3 className="mn-headline max-w-[22ch] text-balance">{q.text}</h3>
      <div className="flex items-end gap-3">
        <span className="mn-number relative px-1">
          <CountUp value={top.pct} run={active} suffix="%" />
          <Handles />
        </span>
        <span className="mn-body pb-1.5 font-bold">{top.label}</span>
      </div>
      <div className="mt-auto">
        {q.chart === "waffle" && <DotWaffle list={list} active={active} seed={index + 1} />}
        {q.chart === "columns" && <DotColumns list={list} active={active} scale={q.scale} />}
        {q.chart === "rows" && <DotRows list={list} active={active} />}
      </div>
    </article>
  );
}
