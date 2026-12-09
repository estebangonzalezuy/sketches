import { lead, shares } from "@/lib/motion-now/survey";
import type { Chapter } from "@/lib/motion-now/types";
import { KvPixel } from "@/lib/motion-now/ui/kv-pixel";

/**
 * Chapter opener, Editions-style: a full-width panel in the chapter's pair with its number,
 * title and a pixel kv illustration built like a kv-posters Construct, its blocks coloured by the chapter's first question.
 */
export function ChapterPanel({ chapter }: { chapter: Chapter }) {
  const first = chapter.questions[0];
  const list = shares(first);
  const top = lead(list);
  return (
    <header className={`mn-pair-${chapter.pair} grid gap-8 px-4 py-10 sm:px-8 lg:grid-cols-12 lg:items-end lg:px-10 lg:py-14`}>
      <div className="lg:col-span-7">
        <p className="mn-label">Chapter {chapter.number}</p>
        <h2 className="mn-display-l mt-4">{chapter.title}</h2>
        <p className="mt-8 flex items-baseline gap-3">
          <span className="mn-number">{top.pct}%</span>
          <span className="mn-body max-w-[22ch]">{top.label.toLowerCase()}</span>
        </p>
        <p className="mn-label mt-3 max-w-[48ch]">{first.text}</p>
      </div>
      <KvPixel pcts={list.map((s) => s.pct)} seed={chapter.number.charCodeAt(1) * 3} kind={Number(chapter.number) % 2 === 1 ? "spiral" : "flower"} notes={chapter.questions.map((q) => [q.id.toUpperCase(), q.text])} className="mx-auto w-full max-w-sm lg:col-span-5 lg:max-w-none" />
    </header>
  );
}
