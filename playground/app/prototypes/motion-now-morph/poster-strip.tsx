import { FOOTNOTE_ID } from "./chapter-nav";
import { shares } from "@/lib/motion-now/survey";
import { Poster } from "@/lib/motion-now/ui/poster";
import { scrollToSection } from "@/lib/motion-now/ui/scroll-to";
import type { Chapter, PairName } from "@/lib/motion-now/types";

const TILT = [-4, 3, -2, 5, -3, 2];

/** Splits a title into two lines for a poster: "What comes next" → "What comes", "next". */
export function posterLines(title: string): string[] {
  const words = title.split(" ");
  if (words.length < 2) return [title];
  const cut = Math.ceil(words.length / 2);
  return [words.slice(0, cut).join(" "), words.slice(cut).join(" ")];
}

/**
 * Contents as a band of tilted posters drifting sideways, as in the Motion, Now motion
 * pieces: one poster per chapter, its blocks coloured by the chapter's first question,
 * plus the asterisk. Each glides to its
 * chapter. The track is doubled for a seamless loop; the copy is hidden from assistive
 * tech and the tab order. Hover or focus pauses it.
 */
export function PosterStrip({ chapters }: { chapters: Chapter[] }) {
  const items: { id: string; pair: PairName; title: string[]; wire?: boolean; pcts?: number[] }[] = [
    ...chapters.map((c) => ({ id: c.id, pair: c.pair, title: posterLines(c.title), pcts: shares(c.questions[0]).map((s) => s.pct) })),
    { id: FOOTNOTE_ID, pair: "sun", title: ["Not", "counted yet"], wire: true },
  ];
  const track = (copy: boolean) =>
    items.map((it, i) => (
      <li key={`${copy}${it.id}`} className="w-48 shrink-0 py-8 sm:w-60" style={{ transform: `rotate(${TILT[i % TILT.length]}deg)` }}>
        <a
          href={`#${it.id}`}
          onClick={(e) => {
            e.preventDefault();
            scrollToSection(it.id);
          }}
          aria-hidden={copy || undefined}
          tabIndex={copy ? -1 : undefined}
          aria-label={copy ? undefined : it.title.join(" ")}
          className={`mn-pair-${it.pair} mn-poster block transition-transform active:scale-[0.98] lg:hover:-translate-y-2`}
        >
          <Poster cols={12} rows={16} seed={i * 7 + 2} title={it.title} titleSize={15} flower={{ x: 6, y: 8.6, size: 10.5 }} compact wire={it.wire} pcts={it.pcts} />
        </a>
      </li>
    ));
  return (
    <section aria-label="Contents" className="mn-pair-sky overflow-hidden py-6 lg:py-10">
      <ol className="mn-marquee flex w-max gap-6 px-3 sm:gap-10">
        {track(false)}
        {track(true)}
      </ol>
    </section>
  );
}
