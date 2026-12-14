"use client";

import { useRef } from "react";
import { pctsOf } from "@/lib/motion-now/data";
import { Poster } from "@/lib/motion-now/ui/poster";
import type { Meta } from "@/lib/motion-now/types";
import { MetaTable } from "./meta-table";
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
      <div className="mt-8 px-1 lg:mt-10">
        <MetaTable meta={meta} questions={questions} run={active} large />
      </div>
    </section>
  );
}
