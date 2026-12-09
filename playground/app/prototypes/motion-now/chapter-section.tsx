import { Dimension } from "@/lib/motion-now/ui/dimension";
import { CropMarks, SlugLine } from "@/lib/motion-now/ui/print-marks";
import { Flower } from "@/lib/motion-now/ui/flower";
import { SpiralRosette } from "@/lib/motion-now/ui/spiral-rosette";
import { PixelFlower } from "@/lib/motion-now/ui/pixel-flower";
import { QuestionCard } from "./question-card";
import type { Chapter } from "@/lib/motion-now/types";

/** Bento rhythm on wide screens: wide, narrow, narrow, wide… (12-column grid). */
const SPANS = ["lg:col-span-7", "lg:col-span-5", "lg:col-span-5", "lg:col-span-7"];

/**
 * A chapter: one palette pair, full bleed. The opener (number and title) sticks on wide
 * screens while the question cards scroll past, as in a printed edition's section.
 */
export function ChapterSection({ chapter, sheet, sheets, total }: { chapter: Chapter; sheet: number; sheets: number; total: number }) {
  const n = chapter.questions.length;
  return (
    <section id={chapter.id} aria-labelledby={`${chapter.id}-title`} className={`mn-pair-${chapter.pair} scroll-mt-28 lg:scroll-mt-12`}>
      <div className="relative px-4 pt-10 pb-4 sm:px-8 lg:px-10 lg:pt-14">
        <SlugLine
          items={[`MN—${chapter.number}`, chapter.title, `${n} questions`, `Sheet ${String(sheet).padStart(2, "0")} / ${String(sheets).padStart(2, "0")}`]}
        />
        <div className="mt-8 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4 lg:mt-12">
          <div className="min-w-0">
            <Dimension label={`${chapter.number} / ${chapter.title}`} className="mb-4 max-w-md" />
            <div className="flex gap-3 sm:gap-5">
              <Dimension vertical label={`${n} questions`} />
              <h2 id={`${chapter.id}-title`} className="mn-display-l">
                <span className="block">{chapter.number}</span>
                <span className="block">{chapter.title}</span>
              </h2>
            </div>
          </div>
          <ChapterMark kind={(sheet - 1) % 3} />
        </div>
      </div>
      <div className="relative grid gap-3 px-4 pt-6 pb-14 sm:px-8 lg:grid-cols-12 lg:gap-4 lg:px-10 lg:pb-20">
        {chapter.questions.map((q, i) => (
          <QuestionCard key={q.id} q={q} index={i} total={total} className={i === n - 1 && n % 2 === 1 ? "lg:col-span-12" : SPANS[i % SPANS.length]} />
        ))}
        <CropMarks inset={8} />
      </div>
    </section>
  );
}

/** The chapter's graphic, rotating through the brand shapes: rosette, flower, pixel flower. */
function ChapterMark({ kind }: { kind: number }) {
  const cls = "w-28 self-start sm:w-52 lg:w-80";
  if (kind === 0) return <SpiralRosette className={cls} />;
  if (kind === 1) return <Flower className={cls} />;
  return <PixelFlower className={cls} />;
}
