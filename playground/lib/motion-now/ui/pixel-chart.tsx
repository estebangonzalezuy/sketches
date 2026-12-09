"use client";

import { useMemo, useState } from "react";
import { bars, ridges, wave } from "../pixel-charts";
import { shares } from "../survey";
import type { Question } from "../types";
import { Legend } from "./legend";
import { PixelSheet } from "./pixel-sheet";

const COLS = 36;
const ROWS = 26;

/**
 * A question as a pixel chart on the section's own colour: ridges for one answer, stepped
 * bars for ranges and scales, a mirrored wave for several answers. Pointing at a cell or a
 * key row focuses that answer.
 */
export function PixelChart({ q, seed = 1 }: { q: Question; seed?: number }) {
  const list = shares(q);
  const [focus, setFocus] = useState<number | null>(null);
  const grid = useMemo(() => {
    const pcts = shares(q).map((s) => s.pct);
    if (q.chart === "columns") return bars(pcts, COLS, ROWS, seed);
    if (q.chart === "rows") return wave(pcts, COLS, ROWS, seed);
    return ridges(pcts, COLS, ROWS, seed);
  }, [q, seed]);
  const label = list.map((s) => `${s.label} ${s.pct}%`).join(", ");
  const key = list.map((s, i) => ({ ...s, i }));
  const onCell = (c: number | null, touch: boolean) => setFocus((f) => (touch && c === f ? null : c));

  return (
    <div className="grid gap-4">
      <PixelSheet grid={grid} label={label} mirror={q.chart === "rows"} focus={focus} onFocus={onCell} />
      {q.chart === "columns" ? (
        <div>
          <ol className="grid gap-1" style={{ gridTemplateColumns: `repeat(${list.length}, minmax(0, 1fr))` }}>
            {key.map((s) => (
              <li key={s.label} className={`min-w-0 transition-opacity duration-300 ${focus !== null && focus !== s.i ? "opacity-40" : ""}`}>
                <span className="mn-label block">{s.pct}%</span>
                <span className="mn-body block truncate text-sm">{s.label}</span>
              </li>
            ))}
          </ol>
          {q.scale && (
            <p className="mn-label mt-2 flex justify-between">
              <span>← {q.scale[0]}</span>
              <span>{q.scale[1]} →</span>
            </p>
          )}
        </div>
      ) : (
        <Legend items={q.chart === "rows" ? key : [...key].reverse()} square focus={focus} onFocus={setFocus} />
      )}
    </div>
  );
}
