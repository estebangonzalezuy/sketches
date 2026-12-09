import type { Chapter } from "@/lib/motion-now/types";
import { ChapterPanel } from "./chapter-panel";
import { FindingCard } from "./finding-card";

/** A chapter: the coloured opener, then its findings as cards on the chapter colour's paper. */
export function ChapterBlock({ chapter, index, total }: { chapter: Chapter; index: number; total: number }) {
  return (
    <section id={chapter.id} aria-label={`${chapter.number} ${chapter.title}`} className="scroll-mt-24 lg:scroll-mt-12">
      <ChapterPanel chapter={chapter} index={index} />
      <div className={`mn-pair-${chapter.pair} grid gap-3 px-3 pb-3 sm:px-4 sm:pb-4 md:grid-cols-2 lg:px-6 lg:pb-6`}>
        {chapter.questions.map((q, i) => (
          <FindingCard key={q.id} q={q} index={i} total={total} wide={i === chapter.questions.length - 1 && i % 2 === 0} />
        ))}
      </div>
    </section>
  );
}
