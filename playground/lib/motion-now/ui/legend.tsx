import type { Share } from "../types";
import { tone } from "./tone";

type Item = Share & { i: number };

/**
 * Answer key: swatch in the answer's tone, label, share. With `onFocus`, each row is a
 * button that focuses its answer (pointer over it, or a tap); the others fade back.
 */
export function Legend({ items, square = false, focus = null, onFocus }: { items: Item[]; square?: boolean; focus?: number | null; onFocus?: (i: number | null) => void }) {
  return (
    <ul className="grid">
      {items.map((s) => {
        const dim = focus !== null && focus !== s.i;
        const row = (
          <>
            <span className={`size-3.5 transition-transform duration-300 ${square ? "" : "rounded-full"} ${focus === s.i ? "scale-125" : ""}`} style={{ backgroundColor: tone(s.i) }} />
            <span className="mn-body text-left">{s.label}</span>
            <span className="mn-label">{s.pct}%</span>
          </>
        );
        const cls = `grid w-full grid-cols-[0.875rem_minmax(0,1fr)_auto] items-center gap-2.5 transition-opacity duration-300 ${dim ? "opacity-40" : ""}`;
        return (
          <li key={s.label}>
            {onFocus ? (
              <button
                type="button"
                aria-pressed={focus === s.i}
                className={`${cls} min-h-11 lg:min-h-9`}
                onPointerEnter={(e) => e.pointerType === "mouse" && onFocus(s.i)}
                onPointerLeave={(e) => e.pointerType === "mouse" && onFocus(null)}
                onClick={() => onFocus(focus === s.i ? null : s.i)}
              >
                {row}
              </button>
            ) : (
              <div className={`${cls} min-h-8`}>{row}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
