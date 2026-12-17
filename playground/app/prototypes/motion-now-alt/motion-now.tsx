"use client";

import { BoilFilters } from "@/lib/motion-now/ui/boil";
import "@/lib/motion-now/brand.css";
import "./alt.css";
import { ChapterNav } from "./chapter-nav";
import { ChapterSection } from "./chapter-section";
import { Cover } from "./cover";
import { questionCount, survey } from "@/lib/motion-now/data";
import { Footnote } from "./footnote";
import { PixelTrail } from "./pixel-trail";
import { PosterStrip } from "./poster-strip";
import { ReportTabs } from "./report-tabs";
import { Takeaways } from "./takeaways";
import { useView } from "./use-tab";

/** Motion, Now ALT (micro-interactions, see alt.css). Two tabs (use-tab.ts): the report (cover poster, a strip of chapter posters, five chapters and the footnote, with a sticky chapter index) and the takeaways for the talk, in English or Spanish. */
export function MotionNow() {
  const { meta, chapters } = survey;
  const { tab, lang } = useView();
  return (
    <div data-capture-nofilter className="mn-root mn-alt flex flex-1 flex-col overflow-x-clip">
      <BoilFilters />
      <PixelTrail />
      {tab === "takeaways" && <ReportTabs tab={tab} lang={lang} />}
      {tab === "takeaways" ? (
        <Takeaways lang={lang} />
      ) : (
        <>
          <Cover meta={meta} questions={questionCount} />
          <PosterStrip chapters={chapters} />
          <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
            <ChapterNav chapters={chapters} />
            <main className="min-w-0">
              {chapters.map((c, i) => (
                <ChapterSection key={c.id} chapter={c} sheet={i + 1} total={questionCount} />
              ))}
              <Footnote meta={meta} questions={questionCount} />
            </main>
          </div>
        </>
      )}
    </div>
  );
}
