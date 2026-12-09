import { ROW_UNIT, rowDots } from "../units";
import type { Share } from "../types";
import { tone } from "./tone";

const PER_ROW = 100 / ROW_UNIT;

/** Rows of dots, one per 2 %, each answer in its colour, filling left to right. */
export function DotRows({ list, active }: { list: Share[]; active: boolean }) {
  return (
    <ul className="grid gap-3.5" aria-label={list.map((s) => `${s.label} ${s.pct}%`).join(", ")}>
      {list.map((s, row) => (
        <li key={s.label} className="grid gap-1">
          <div className="flex items-baseline justify-between gap-3">
            <span className="mn-body min-w-0">{s.label}</span>
            <span className="mn-label shrink-0">{s.pct}%</span>
          </div>
          <div className="grid" style={{ gridTemplateColumns: `repeat(${PER_ROW}, minmax(0, 1fr))` }} aria-hidden>
            {Array.from({ length: rowDots(s.pct) }, (_, i) => (
              <span key={i} className="aspect-square p-[12%]">
                <span
                  className="mn-dot block size-full"
                  style={{ backgroundColor: tone(row), transform: active ? "none" : "scale(0)", transitionDelay: `${row * 70 + i * 14}ms` }}
                />
              </span>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}
