"use client";

import { useRef, useState } from "react";
import { formatNumber, shares } from "@/lib/motion-now/survey";
import type { Meta } from "@/lib/motion-now/types";
import { CountUp } from "@/lib/motion-now/ui/count-up";
import { Legend } from "@/lib/motion-now/ui/legend";
import { CropMarks, SlugLine } from "@/lib/motion-now/ui/print-marks";
import { useInView } from "@/lib/motion-now/ui/use-in-view";
import { CrowdFlower } from "./crowd-flower";
import { HERO_CHIPS, heroQuestions, PER_DOT } from "./data";

/**
 * Edition hero: the title, the headline numbers, and the crowd. Chips pick the question
 * the crowd is coloured by; the legend and the question text follow.
 */
export function Hero({ meta, questions }: { meta: Meta; questions: number }) {
  const ref = useRef<HTMLElement>(null);
  const active = useInView(ref, 0.1);
  const [pick, setPick] = useState(0);
  const [focus, setFocus] = useState<number | null>(null);
  const q = heroQuestions[pick];
  const list = shares(q);
  const dots = Math.round(meta.respondents / PER_DOT);

  return (
    <section ref={ref} aria-labelledby="ed-title" className="mn-pair-cream mn-blueprint relative overflow-hidden px-4 pt-6 pb-12 sm:px-8 lg:px-10 lg:pb-16">
      <SlugLine items={[meta.shortName, "Annual report", "Global · anonymous", `Launch ${meta.launch}`]} />
      <h1 id="ed-title" className="mn-display-xl mt-8 lg:mt-10">
        Motion, <span className="whitespace-nowrap">Now*</span>
      </h1>
      <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-12 lg:items-center">
        <div className="relative mx-auto w-full max-w-xl lg:order-2 lg:col-span-7">
          <CrowdFlower count={dots} list={list} focus={focus} onFocus={setFocus} label={`${dots} dots, one per ${PER_DOT} respondents, coloured by answers to: ${q.text}`} />
          <CropMarks inset={0} />
        </div>
        <div className="lg:col-span-5">
          <p className="mn-label">Colour the crowd by</p>
          <div role="group" aria-label="Question" className="mt-3 flex flex-wrap gap-2">
            {heroQuestions.map((h, i) => (
              <button
                key={h.id}
                type="button"
                aria-pressed={i === pick}
                onClick={() => {
                  setPick(i);
                  setFocus(null);
                }}
                className={`min-h-11 px-4 text-[1.0625rem] font-bold transition-colors ${i === pick ? "bg-(--mn-ink) text-(--mn-paper)" : "bg-(--mn-paper) active:bg-(--mn-ink)/10 lg:hover:bg-(--mn-ink)/10"}`}
              >
                {HERO_CHIPS[h.id] ?? h.id}
              </button>
            ))}
          </div>
          <p className="mn-headline mt-6 max-w-[24ch]">{q.text}</p>
          <div className="mt-5 max-w-sm">
            <Legend items={list.map((s, i) => ({ ...s, i })).sort((a, b) => b.pct - a.pct)} focus={focus} onFocus={setFocus} />
          </div>
          <p className="mn-label mt-4">
            1 dot = {PER_DOT} respondents · n = {formatNumber(q.n)}
          </p>
        </div>
      </div>
      <dl className="mt-12 grid grid-cols-3 gap-4 lg:mt-16">
        {[
          ["Respondents", meta.respondents],
          ["Countries", meta.countries],
          ["Questions", questions],
        ].map(([k, v]) => (
          <div key={k} className="flex flex-col-reverse gap-2">
            <dt className="mn-label">{k}</dt>
            <dd className="mn-number text-[clamp(2.25rem,7vw,6.5rem)]">
              <CountUp value={v as number} run={active} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
