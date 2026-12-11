"use client";

import { useRef } from "react";
import { CountUp } from "@/lib/motion-now/ui/count-up";
import { pctsOf } from "@/lib/motion-now/data";
import { Poster } from "@/lib/motion-now/ui/poster";
import type { Meta } from "@/lib/motion-now/types";
import { MorphTitle } from "./morph-title";
import { useInView } from "@/lib/motion-now/ui/use-in-view";
import { useRandomSeed } from "@/lib/motion-now/ui/use-random-seed";

const TITLE = ["Motion,", "Now"];
/** The cover is coloured by who answered: how they describe what they do. */
const COVER_PCTS = pctsOf("q01");

/**
 * Cover: the Motion, Now poster. Its wireframe appears first, then the blocks fill, each
 * colour an answer to "How do you describe what you do?" by area, and the flower appears:
 * a document being made. The title's second word morphs (morph-title.tsx). Landscape from lg, portrait below. The block layout is new on
 * every load, and pointing at (or tapping) a block paints, repaints or clears it.
 */
export function Cover({ meta, questions }: { meta: Meta; questions: number }) {
  const ref = useRef<HTMLElement>(null);
  const active = useInView(ref, 0.1);
  const seed = useRandomSeed(4);

  return (
    <section ref={ref} aria-labelledby="mn-title" className="mn-pair-sun px-3 pt-3 pb-10 sm:px-6 sm:pt-6 lg:px-10">
      <h1 id="mn-title" className="sr-only">
        {meta.title}, {meta.publisher}
      </h1>
      <div className="mn-poster mn-cover-poster">
        <Poster className="hidden lg:block" cols={32} rows={18} seed={seed} title={TITLE} titleSlot={<MorphTitle />} titleSize={14} interactive spin flower={{ x: 21.5, y: 9.4, size: 14.5 }} pcts={COVER_PCTS} />
        <Poster className="lg:hidden" cols={18} rows={26} seed={seed + 5} title={TITLE} titleSlot={<MorphTitle />} titleSize={22} interactive spin flower={{ x: 9, y: 14.6, size: 15.5 }} pcts={COVER_PCTS} />
      </div>
      <dl className="mt-8 grid grid-cols-2 gap-x-4 gap-y-6 px-1 sm:grid-cols-4 lg:mt-10">
        <Stat label="Respondents">
          <CountUp value={meta.respondents} run={active} />
        </Stat>
        <Stat label="Cities">
          <CountUp value={meta.cities} run={active} />
        </Stat>
        <Stat label="Questions">
          <CountUp value={questions} run={active} />
        </Stat>
        <Stat label={`Fieldwork · launch ${meta.launch}`}>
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
