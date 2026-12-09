"use client";

import { useRef } from "react";
import { ColumnsChart } from "./columns-chart";
import { CountUp } from "./count-up";
import { Handles } from "./handles";
import { RowsChart } from "./rows-chart";
import { formatNumber, lead, shares } from "./survey";
import type { Question } from "./types";
import { useInView } from "./use-in-view";
import { WaffleChart } from "./waffle-chart";

/**
 * One survey question as a card of the bento grid: label slug, the question as asked, the
 * lead answer counting up (with selection handles), and the chart of squares. `reverse`
 * prints the card in the pair's reverse colours, for rhythm across the grid.
 */
export function QuestionCard({ q, index, reverse, className = "" }: { q: Question; index: number; reverse: boolean; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  const active = useInView(ref, 0.25);
  const list = shares(q);
  const top = lead(list);

  return (
    <article
      ref={ref}
      className={`relative flex flex-col gap-6 p-5 sm:p-7 ${reverse ? "mn-rev" : "mn-blueprint"} ${className}`}
    >
      <div className="mn-label flex justify-between gap-3">
        <span>{q.id.toUpperCase()}</span>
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
        {q.chart === "waffle" && <WaffleChart list={list} active={active} seed={index + 1} />}
        {q.chart === "columns" && <ColumnsChart list={list} active={active} scale={q.scale} />}
        {q.chart === "rows" && <RowsChart list={list} active={active} />}
      </div>
    </article>
  );
}
