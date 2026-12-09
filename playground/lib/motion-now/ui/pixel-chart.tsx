"use client";

import { useMemo } from "react";
import { bars, ridges, wave } from "../pixel-charts";
import { shares } from "../survey";
import type { Question } from "../types";
import { Legend } from "./legend";
import { PixelSheet } from "./pixel-sheet";

const COLS = 36;
const ROWS = 26;

/**
 * A question as a pixel chart: ridges for one answer, stepped bars for ranges and scales,
 * a mirrored wave for several answers. Bars carry their labels underneath; the others a key.
 */
export function PixelChart({ q, seed = 1 }: { q: Question; seed?: number }) {
  const list = shares(q);
  const pcts = list.map((s) => s.pct);
  const grid = useMemo(() => {
    if (q.chart === "columns") return bars(pcts, COLS, ROWS, seed);
    if (q.chart === "rows") return wave(pcts, COLS, ROWS, seed);
    return ridges(pcts, COLS, ROWS, seed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, seed]);
  const label = list.map((s) => `${s.label} ${s.pct}%`).join(", ");
  const key = list.map((s, i) => ({ ...s, i }));

  return (
    <div className="grid gap-4">
      <PixelSheet grid={grid} label={label} sweep={q.chart === "rows" ? "right" : "up"} />
      {q.chart === "columns" ? (
        <div>
          <ol className="grid gap-1 px-[3.7%]" style={{ gridTemplateColumns: `repeat(${list.length}, minmax(0, 1fr))` }}>
            {list.map((s) => (
              <li key={s.label} className="min-w-0">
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
        <Legend items={q.chart === "rows" ? key : [...key].reverse()} square />
      )}
    </div>
  );
}
