import { FOOTNOTE_ID } from "./chapter-nav";
import { TileType, type TileStyle } from "./tile-type";
import type { Chapter } from "./types";

const STYLES: TileStyle[] = ["circle", "repeat", "stack", "diagonal", "sides"];

/**
 * Contents as tiles: every chapter a square piece in its own pair, its title set in a
 * different typographic arrangement, like the name tiles on the moodboard.
 */
export function Contents({ chapters }: { chapters: Chapter[] }) {
  const tiles = [
    ...chapters.map((c, i) => ({ id: c.id, pair: c.pair, label: `MN—${c.number}`, meta: `${c.questions.length} Q`, title: c.title, style: STYLES[i % STYLES.length] })),
    { id: FOOTNOTE_ID, pair: "yellow", label: "MN—*", meta: "", title: "*", style: "glyph" as TileStyle },
  ];
  return (
    <section aria-label="Contents" className="mn-pair-cream px-4 py-10 sm:px-8 lg:px-10 lg:py-14">
      <ol className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
        {tiles.map((t) => (
          <li key={t.id}>
            <a
              href={`#${t.id}`}
              aria-label={t.title === "*" ? "Not counted yet" : t.title}
              className={`mn-pair-${t.pair} flex aspect-square flex-col gap-2 p-3 transition-transform active:scale-[0.98] sm:p-4 lg:hover:-translate-y-1`}
            >
              <span className="mn-label flex justify-between">
                <span>{t.label}</span>
                <span>{t.meta}</span>
              </span>
              <span className="min-h-0 flex-1 p-1">
                <TileType text={t.title} style={t.style} id={t.id} />
              </span>
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}
