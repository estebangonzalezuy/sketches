import { COLUMN_WIDTH } from "../units";
import type { Share } from "../types";
import { tone } from "./tone";

/**
 * Columns of stacked dots, one per percent, four wide, each answer in its own colour.
 * Each column builds from the bottom when `active`.
 */
export function DotColumns({ list, active, scale }: { list: Share[]; active: boolean; scale?: [string, string] }) {
  const max = Math.max(...list.map((s) => s.pct));
  return (
    <div>
      <div className="flex items-end gap-2 sm:gap-3" role="img" aria-label={list.map((s) => `${s.label} ${s.pct}%`).join(", ")}>
        {list.map((s, col) => (
          <div key={s.label} className="flex min-w-0 max-w-24 flex-1 flex-col items-stretch gap-1.5">
            <span className="mn-label" style={{ opacity: active ? 1 : 0, transition: "opacity 600ms 500ms" }}>
              {s.pct}%
            </span>
            <div className="flex flex-wrap-reverse content-start">
              {Array.from({ length: s.pct }, (_, i) => (
                <span key={i} className="aspect-square p-[5%]" style={{ width: `${100 / COLUMN_WIDTH}%` }}>
                  <span
                    className="mn-dot block size-full"
                    style={{
                      backgroundColor: tone(col),
                      transform: active ? "none" : "scale(0)",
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
