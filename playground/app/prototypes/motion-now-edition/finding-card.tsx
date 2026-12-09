import { formatNumber, lead, shares } from "@/lib/motion-now/survey";
import type { Question } from "@/lib/motion-now/types";
import { PixelChart } from "@/lib/motion-now/ui/pixel-chart";

/** One finding: the question, its leading answer, and the full pixel chart with its key. */
export function FindingCard({ q, index, total, wide = false }: { q: Question; index: number; total: number; wide?: boolean }) {
  const top = lead(shares(q));
  return (
    <article className={`flex flex-col border-t border-current px-1 pt-5 pb-8 sm:px-2 ${wide ? "md:col-span-2" : ""}`}>
      <p className="mn-label flex justify-between">
        <span>
          {q.id.toUpperCase()} / {total}
        </span>
        <span>
          n = {formatNumber(q.n)}
          {q.multi ? " · multiple answers" : ""}
        </span>
      </p>
      <h3 className="mn-headline mt-5 max-w-[24ch]">{q.text}</h3>
      <p className="mt-6 flex items-baseline gap-3">
        <span className="mn-number">{top.pct}%</span>
        <span className="mn-body">{top.label}</span>
      </p>
      <div className={`mt-auto pt-6 ${wide ? "md:mx-auto md:w-full md:max-w-xl" : ""}`}>
        <PixelChart q={q} seed={index + 1} />
      </div>
    </article>
  );
}
