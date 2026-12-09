import { COLUMN_WIDTH } from "./grid-layout";
import type { Share } from "./types";

/**
 * Columns of stacked squares, one per percent, four wide: blocks piling up like the
 * staircase in the moodboard. Each column builds from the bottom when `active`.
 */
export function ColumnsChart({ list, active, scale }: { list: Share[]; active: boolean; scale?: [string, string] }) {
  const max = Math.max(...list.map((s) => s.pct));
  return (
    <div>
      <div className="flex items-end gap-2 sm:gap-3" role="img" aria-label={list.map((s) => `${s.label} ${s.pct}%`).join(", ")}>
        {list.map((s) => (
          <div key={s.label} className="flex min-w-0 max-w-24 flex-1 flex-col items-stretch gap-1.5">
            <span className="mn-label" style={{ opacity: active ? 1 : 0, transition: "opacity 600ms 500ms" }}>
              {s.pct}%
            </span>
            <div className="flex flex-wrap-reverse content-start">
              {Array.from({ length: s.pct }, (_, i) => (
                <span key={i} className="aspect-square p-px" style={{ width: `${100 / COLUMN_WIDTH}%` }}>
                  <span
                    className="mn-sq block size-full origin-bottom"
                    style={{
                      transform: active ? "none" : "scaleY(0)",
                      transitionDelay: `${Math.floor(i / COLUMN_WIDTH) * 35 + (i % COLUMN_WIDTH) * 8}ms`,
                    }}
                  />
                </span>
              ))}
            </div>
            <span className={`mn-body truncate ${s.pct === max ? "font-bold" : ""}`}>{s.label}</span>
          </div>
        ))}
      </div>
      {scale && (
        <div className="mn-label mt-2 flex justify-between">
          <span>← {scale[0]}</span>
          <span>{scale[1]} →</span>
        </div>
      )}
    </div>
  );
}
