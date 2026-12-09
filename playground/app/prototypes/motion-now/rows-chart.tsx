import { ROW_UNIT, rowSquares } from "./grid-layout";
import type { Share } from "./types";

const PER_ROW = 100 / ROW_UNIT;

/** Rows of squares, one per 2 %, filling left to right like seats being taken. */
export function RowsChart({ list, active }: { list: Share[]; active: boolean }) {
  return (
    <ul className="grid gap-3.5" aria-label={list.map((s) => `${s.label} ${s.pct}%`).join(", ")}>
      {list.map((s, row) => (
        <li key={s.label} className="grid gap-1">
          <div className="flex items-baseline justify-between gap-3">
            <span className="mn-body min-w-0">{s.label}</span>
            <span className="mn-label shrink-0">{s.pct}%</span>
          </div>
          <div className="grid" style={{ gridTemplateColumns: `repeat(${PER_ROW}, minmax(0, 1fr))` }} aria-hidden>
            {Array.from({ length: rowSquares(s.pct) }, (_, i) => (
              <span key={i} className="aspect-square p-px">
                <span
                  className="mn-sq block size-full origin-left"
                  style={{
                    transform: active ? "none" : "scale(0)",
                    transitionDelay: `${row * 70 + i * 14}ms`,
                  }}
                />
              </span>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}
