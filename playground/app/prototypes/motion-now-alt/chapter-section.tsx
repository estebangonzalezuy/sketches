"use client";

import { CropMarks } from "@/lib/motion-now/ui/print-marks";
import { pctsOf } from "@/lib/motion-now/data";
import { KvPixel } from "@/lib/motion-now/ui/kv-pixel";
import { HoverWords } from "./hover-words";
import { QuestionCard } from "./question-card";
import { Specks } from "./specks";
import { useTapToggle } from "./use-tap-toggle";
import type { Chapter } from "@/lib/motion-now/types";

/** Bento rhythm on wide screens: wide, narrow, narrow, wide… (12-column grid). */
const SPANS = ["lg:col-span-7", "lg:col-span-5", "lg:col-span-5", "lg:col-span-7"];

/**
 * A chapter: one palette pair, full bleed. The opener (number and title) sticks on wide
 * screens while the question cards scroll past, as in a printed edition's section.
 */
export function ChapterSection({ chapter, sheet, total }: { chapter: Chapter; sheet: number; total: number }) {
  const n = chapter.questions.length;
  const tap = useTapToggle();
  return (
    <section id={chapter.id} aria-labelledby={`${chapter.id}-title`} className={`mn-pair-${chapter.pair} scroll-mt-28 lg:scroll-mt-12`}>
      <div className="relative px-4 pt-10 pb-4 sm:px-8 lg:px-10 lg:pt-14">
        <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)]">
          <h2 id={`${chapter.id}-title`} {...tap} className="mn-display-l">
            <span className="block">{chapter.number}</span>
            <span className="block">
              <HoverWords text={chapter.title} />
            </span>
          </h2>
          <KvPixel
            pcts={pctsOf(chapter.questions[0].id)}
            seed={sheet * 5 + 1}
            kind={sheet % 2 === 1 ? "spiral" : "flower"}
            notes={chapter.questions.map((q) => [`${q.id.toUpperCase()} / ${total}`, q.text])}
            cells
            turn
            className="w-full max-w-md cursor-crosshair"
          />
        </div>
      </div>
      <div className="relative grid gap-x-10 px-4 pt-6 pb-14 sm:px-8 lg:grid-cols-12 lg:px-10 lg:pb-20">
        {chapter.questions.map((q, i) => (
          <QuestionCard key={q.id} q={q} index={i} total={total} className={i === n - 1 && n % 2 === 1 ? "lg:col-span-12" : SPANS[i % SPANS.length]} />
        ))}
        <CropMarks inset={8} />
        <Specks seed={chapter.id} count={3} />
      </div>
    </section>
  );
}
