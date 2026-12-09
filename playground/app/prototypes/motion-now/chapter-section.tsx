import { Dimension } from "./dimension";
import { CropMarks, SlugLine } from "./print-marks";
import { Flower } from "./flower";
import { SpiralRosette } from "./spiral-rosette";
import { SteppedShape } from "./stepped-shape";
import { QuestionCard } from "./question-card";
import type { Chapter } from "./types";

/** Bento rhythm on wide screens: wide, narrow, narrow, wide… (12-column grid). */
const SPANS = ["lg:col-span-7", "lg:col-span-5", "lg:col-span-5", "lg:col-span-7"];

/** Each chapter's stepped shape differs a little: grid size and ring count. */
const RINGS = [{ n: 18, r: 3 }, { n: 14, r: 2 }, { n: 20, r: 4 }, { n: 12, r: 2 }, { n: 16, r: 3 }];

/**
 * A chapter: one palette pair, full bleed. The opener (number and title) sticks on wide
 * screens while the question cards scroll past, as in a printed edition's section.
 */
export function ChapterSection({ chapter, sheet, sheets }: { chapter: Chapter; sheet: number; sheets: number }) {
  const n = chapter.questions.length;
  const rings = RINGS[(sheet - 1) % RINGS.length];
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
          <ChapterMark kind={(sheet - 1) % 3} rings={rings} />
        </div>
      </div>
      <div className="relative grid gap-3 px-4 pt-6 pb-14 sm:px-8 lg:grid-cols-12 lg:gap-4 lg:px-10 lg:pb-20">
        {chapter.questions.map((q, i) => (
          <QuestionCard key={q.id} q={q} index={i} reverse={i % 3 === 1} className={i === n - 1 && n % 2 === 1 ? "lg:col-span-12" : SPANS[i % SPANS.length]} />
        ))}
        <CropMarks inset={8} />
      </div>
    </section>
  );
}

/** The chapter's graphic, rotating through the brand shapes: rosette, flower, stepped. */
function ChapterMark({ kind, rings }: { kind: number; rings: { n: number; r: number } }) {
  const cls = "w-28 self-start sm:w-52 lg:w-80";
  if (kind === 0) return <SpiralRosette className={cls} />;
  if (kind === 1) return <Flower className={cls} />;
  return <SteppedShape n={rings.n} rings={rings.r} className={cls} />;
}
