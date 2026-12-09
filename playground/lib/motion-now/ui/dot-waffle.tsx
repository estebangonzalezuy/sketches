import { waffle, WAFFLE_SIDE } from "../units";
import type { Share } from "../types";
import { tone } from "./tone";

const STEP = 100 / WAFFLE_SIDE;

/**
 * 100 dots, one per percent, coloured by answer. They start as a mixed crowd in shuffled
 * spots and sort themselves into groups when `active`.
 */
export function DotWaffle({ list, active, seed }: { list: Share[]; active: boolean; seed: number }) {
  const { dots, start } = waffle(list, seed);
  const legend = list.map((s, i) => ({ ...s, i })).sort((a, b) => b.pct - a.pct);
  return (
    <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] sm:items-end">
      <div className="relative aspect-square w-full max-w-80" role="img" aria-label={legend.map((s) => `${s.label} ${s.pct}%`).join(", ")}>
        {dots.map((d, i) => {
          const from = start[i];
          const dx = active ? 0 : (from.x - d.x) * 100;
          const dy = active ? 0 : (from.y - d.y) * 100;
          return (
            <span key={i} className="absolute" style={{ left: `${d.x * STEP}%`, top: `${d.y * STEP}%`, width: `${STEP}%`, height: `${STEP}%` }}>
              <span
                className="mn-dot absolute inset-[8%]"
                style={{ backgroundColor: tone(d.tone), transform: `translate(${dx}%, ${dy}%)`, transitionDelay: `${(i % 17) * 18 + Math.floor(i / 17) * 30}ms` }}
              />
            </span>
          );
        })}
      </div>
      <Legend items={legend} />
    </div>
  );
}

export function Legend({ items }: { items: (Share & { i: number })[] }) {
  return (
    <ul className="grid gap-2.5">
      {items.map((s) => (
        <li key={s.label} className="grid grid-cols-[0.875rem_minmax(0,1fr)_auto] items-center gap-2.5">
          <span className="size-3.5 rounded-full" style={{ backgroundColor: tone(s.i) }} />
          <span className="mn-body">{s.label}</span>
          <span className="mn-label">{s.pct}%</span>
        </li>
      ))}
    </ul>
  );
}
