"use client";

import { shares } from "@/lib/motion-now/survey";
import type { Question } from "@/lib/motion-now/types";
import { DotColumns } from "@/lib/motion-now/ui/dot-columns";
import { DotRows } from "@/lib/motion-now/ui/dot-rows";
import { DotWaffle } from "@/lib/motion-now/ui/dot-waffle";

/** The full chart for a question, in the kind survey.json asks for. */
export function FindingChart({ q, seed }: { q: Question; seed: number }) {
  const list = shares(q);
  if (q.chart === "waffle") return <DotWaffle list={list} active seed={seed} />;
  if (q.chart === "columns") return <DotColumns list={list} active scale={q.scale} />;
  return <DotRows list={list} active />;
}
