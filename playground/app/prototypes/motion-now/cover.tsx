"use client";

import { useRef } from "react";
import { CountUp } from "./count-up";
import { CoverCanvas } from "./cover-canvas";
import { CropMarks, SlugLine } from "./print-marks";
import type { Meta } from "./types";
import { useInView } from "./use-in-view";

/** Cover: cream paper, the title, and the blueprint grid filling with participants in every colour. */
export function Cover({ meta, questions }: { meta: Meta; questions: number }) {
  const ref = useRef<HTMLElement>(null);
  const active = useInView(ref, 0.1);
  const squares = Math.round(meta.respondents / meta.squareValue);

  return (
    <section ref={ref} aria-label={meta.title} className="mn-pair-cream mn-cover relative px-4 pt-8 pb-10 sm:px-8 lg:px-10 lg:pt-10">
      <SlugLine items={[meta.shortName, "Annual report", "Global · anonymous", `${questions} questions`, `Launch ${meta.launch}`]} />
      <div className="mt-8 grid gap-8 lg:mt-12 lg:grid-cols-12 lg:items-end">
        <h1 className="mn-display-xl lg:col-span-7">
          <span className="block">Motion,</span>
          <span className="block">Now*</span>
        </h1>
        <div className="lg:col-span-5">
          <div className="mn-blueprint relative aspect-square w-full lg:aspect-[4/5]">
            <CoverCanvas count={squares} label={`${squares} squares, one per ${meta.squareValue} respondents, filling a grid`} />
            <CropMarks inset={0} />
          </div>
          <p className="mn-label mt-3 flex items-center gap-2">
            <span className="inline-block size-2 bg-(--mn-sq)" /> = {meta.squareValue} respondents
          </p>
        </div>
      </div>
      <dl className="mt-10 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4 lg:mt-14">
        <Stat label="Respondents">
          <CountUp value={meta.respondents} run={active} />
        </Stat>
        <Stat label="Countries">
          <CountUp value={meta.countries} run={active} />
        </Stat>
        <Stat label="Questions">
          <CountUp value={questions} run={active} />
        </Stat>
        <Stat label="Fieldwork">
          <span className="text-[0.6em] whitespace-nowrap">{meta.fieldwork}</span>
        </Stat>
      </dl>
    </section>
  );
}

function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col-reverse gap-2">
      <dt className="mn-label">{label}</dt>
      <dd className="mn-number text-[clamp(3rem,7vw,6.5rem)]">{children}</dd>
    </div>
  );
}
