"use client";

import "./motion-now.css";
import { ChapterNav } from "./chapter-nav";
import { ChapterSection } from "./chapter-section";
import { Cover } from "./cover";
import { questionCount, survey } from "./data";
import { Footnote } from "./footnote";
import { PosterStrip } from "./poster-strip";

/** Motion, Now: cover poster, a strip of chapter posters, five chapters and the footnote, with a sticky chapter index. */
export function MotionNow() {
  const { meta, chapters } = survey;
  return (
    <div className="mn-root flex flex-1 flex-col overflow-x-clip">
      <Cover meta={meta} questions={questionCount} />
      <PosterStrip chapters={chapters} />
      <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
        <ChapterNav chapters={chapters} />
        <main className="min-w-0">
          {chapters.map((c, i) => (
            <ChapterSection key={c.id} chapter={c} sheet={i + 1} sheets={chapters.length} />
          ))}
          <Footnote meta={meta} questions={questionCount} />
        </main>
      </div>
    </div>
  );
}
