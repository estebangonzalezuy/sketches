import "@/lib/motion-now/brand.css";
import { questionCount, survey } from "@/lib/motion-now/data";
import { ChapterBlock } from "./chapter-block";
import { EditionNav } from "./edition-nav";
import { Hero } from "./hero";
import { Outro } from "./outro";

/** Motion, Now as an Editions-style report: hero crowd, contents rail, chapters, asterisk. */
export function Edition() {
  return (
    <div className="mn-root overflow-x-clip">
      <Hero meta={survey.meta} questions={questionCount} />
      <div className="lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
        <EditionNav chapters={survey.chapters} />
        <main>
          {survey.chapters.map((c, i) => (
            <ChapterBlock key={c.id} chapter={c} index={i} total={questionCount} />
          ))}
          <Outro meta={survey.meta} />
        </main>
      </div>
    </div>
  );
}
