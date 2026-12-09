import { WAFFLE_SIDE, WAFFLE_SIZES, waffle } from "./grid-layout";
import type { Share } from "./types";

const STEP = 100 / WAFFLE_SIDE;

/**
 * 100 squares, one per percent. They start as a mixed crowd (every square full size, in a
 * shuffled spot) and rearrange into groups when `active`: the lead answer full size, each
 * following answer a smaller square. Two colours only, so size carries the category.
 */
export function WaffleChart({ list, active, seed }: { list: Share[]; active: boolean; seed: number }) {
  const { order, cells, start } = waffle(list, seed);
  return (
    <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] sm:items-end">
      <div className="relative aspect-square w-full max-w-80" role="img" aria-label={order.map((s) => `${s.label} ${s.pct}%`).join(", ")}>
        {cells.map((c, i) => {
          const from = start[i];
          const dx = active ? 0 : (from.x - c.x) * 100;
          const dy = active ? 0 : (from.y - c.y) * 100;
          const scale = active ? c.size : 0.8;
          return (
            <span
              key={i}
              className="absolute"
              style={{ left: `${c.x * STEP}%`, top: `${c.y * STEP}%`, width: `${STEP}%`, height: `${STEP}%` }}
            >
              <span
                className="mn-sq absolute inset-[6%]"
                style={{
                  transform: `translate(${dx}%, ${dy}%) scale(${scale})`,
                  transitionDelay: `${(i % 17) * 18 + Math.floor(i / 17) * 30}ms`,
                }}
              />
            </span>
          );
        })}
      </div>
      <ul className="grid gap-2.5">
        {order.map((s, g) => (
          <li key={s.label} className="grid grid-cols-[1.25rem_minmax(0,1fr)_auto] items-center gap-2.5">
            <span className="grid size-5 place-items-center">
              <span className="bg-(--mn-sq)" style={{ width: `${WAFFLE_SIZES[g] * 100}%`, height: `${WAFFLE_SIZES[g] * 100}%` }} />
            </span>
            <span className="mn-body">{s.label}</span>
            <span className="mn-label">{s.pct}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
