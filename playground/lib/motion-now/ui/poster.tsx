"use client";

import { useRef } from "react";
import { PosterArt, type FlowerSpot } from "./poster-art";
import { useInView } from "./use-in-view";

export type PosterProps = {
  cols: number;
  rows: number;
  seed: number;
  /** Title lines; the last one is set a step to the right, as on the brand posters. */
  title: string[];
  /** Title size in % of the poster's width. */
  titleSize: number;
  flower: FlowerSpot;
  section: string;
  /** Small posters drop the slug lines. */
  compact?: boolean;
  /** Answer shares: colour the blocks by them (see PosterArt). */
  pcts?: number[];
  wire?: boolean;
  className?: string;
};

/**
 * A Motion, Now poster: blocks, flower and type on a blueprint sheet. Colours come from
 * the parent's --mn-a / --mn-b (see .mn-poster). Draws when it scrolls into view.
 */
export function Poster({ cols, rows, seed, title, titleSize, flower, section, compact = false, wire = false, pcts, className = "" }: PosterProps) {
  const ref = useRef<HTMLDivElement>(null);
  const active = useInView(ref, 0.15);
  const unit = (n: number, of: number) => `${(n / of) * 100}%`;
  const land = cols > rows;
  return (
    <div ref={ref} className={`relative w-full overflow-hidden ${className}`} style={{ aspectRatio: `${cols} / ${rows}` }}>
      <PosterArt cols={cols} rows={rows} seed={seed} flower={flower} active={active} wire={wire} density={compact ? 0.7 : 0.55} pcts={pcts} />
      {!compact && (
        <div className="mn-label absolute inset-x-0 flex justify-between px-[6%]" style={{ top: unit(0.25, rows) }}>
          <span>{section}</span>
          <span>Ref. MN</span>
        </div>
      )}
      <p
        aria-hidden
        className={`absolute leading-[0.8] font-bold tracking-[-0.03em] transition-opacity duration-700 ${wire ? "mn-outline-text" : ""}`}
        style={{ left: unit(1.4, cols), top: unit(1.5, rows), fontSize: `${titleSize}cqw`, opacity: active ? 1 : 0, transitionDelay: "200ms" }}
      >
        {title.map((t, i) => (
          <span key={t} className="block" style={{ paddingLeft: i === title.length - 1 && i > 0 ? "0.9em" : 0 }}>
            {t}
          </span>
        ))}
      </p>
      <p
        aria-hidden
        className="mn-outline-text absolute font-medium leading-[0.95] whitespace-nowrap"
        style={{ left: unit(1.4, cols), bottom: unit(1.4, rows), fontSize: compact ? "7cqw" : land ? "2.4cqw" : "4.2cqw" }}
      >
        the Motion
        <br />
        Social Club
      </p>
      <span
        aria-hidden
        className="absolute leading-[0.62] font-bold"
        style={{ right: unit(1.3, cols), bottom: unit(0.9, rows), fontSize: compact ? "34cqw" : land ? "12cqw" : "20cqw" }}
      >
        *
      </span>
    </div>
  );
}
