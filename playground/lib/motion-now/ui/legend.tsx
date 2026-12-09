import type { Share } from "../types";
import { tone } from "./tone";

/** Answer key: swatch in the answer's tone, label, share. Square swatches beside pixel charts. */
export function Legend({ items, square = false }: { items: (Share & { i: number })[]; square?: boolean }) {
  return (
    <ul className="grid gap-2">
      {items.map((s) => (
        <li key={s.label} className="grid grid-cols-[0.875rem_minmax(0,1fr)_auto] items-center gap-2.5">
          <span className={`size-3.5 ${square ? "" : "rounded-full"}`} style={{ backgroundColor: tone(s.i) }} />
          <span className="mn-body">{s.label}</span>
          <span className="mn-label">{s.pct}%</span>
        </li>
      ))}
    </ul>
  );
}
