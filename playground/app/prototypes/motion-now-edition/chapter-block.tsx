import type { Chapter } from "@/lib/motion-now/types";
import { ChapterPanel } from "./chapter-panel";
import { FindingCard } from "./finding-card";

/** A chapter: the coloured opener, then its findings as cards on the chapter colour's paper. */
export function ChapterBlock({ chapter, total }: { chapter: Chapter; total: number }) {
  return (
    <section id={chapter.id} aria-label={`${chapter.number} ${chapter.title}`} className="scroll-mt-24 lg:scroll-mt-12">
      <ChapterPanel chapter={chapter} />
      <div className={`mn-pair-${chapter.pair} grid gap-x-8 px-4 pb-10 sm:px-8 md:grid-cols-2 lg:px-10 lg:pb-14`}>
        {chapter.questions.map((q, i) => (
          <FindingCard key={q.id} q={q} index={i} total={total} wide={i === chapter.questions.length - 1 && i % 2 === 0} />
        ))}
      </div>
    </section>
  );
}
