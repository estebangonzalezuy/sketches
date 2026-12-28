"use client";

import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { UrlState, View } from "./types";
import type { Go } from "./use-url-state";

const VIEWS: { view: View; label: string }[] = [
  { view: "table", label: "Table" },
  { view: "columns", label: "Columns" },
  { view: "map", label: "Map" },
  { view: "about", label: "About" },
];

type Props = { state: UrlState; go: Go; shown: number; total: number };

/** The views as sheet tabs along the bottom, with the count beside them. */
export function SheetBar({ state, go, shown, total }: Props) {
  const place = [state.country, state.city].filter(Boolean).join(", ");
  const filtered = Boolean(state.q || place || state.saved);
  return (
    <div className="msi-line msi-head flex shrink-0 flex-col-reverse border-t pb-[env(safe-area-inset-bottom)] sm:flex-row sm:justify-between">
      <ToggleGroup
        type="single"
        spacing={0}
        value={state.view}
        onValueChange={(view) => view && go({ view: view as View }, "push")}
        aria-label="View"
        className="w-full sm:w-auto"
      >
        {VIEWS.map((v) => (
          <ToggleGroupItem key={v.view} value={v.view} className="msi-line msi-tab h-9 flex-1 border-0 border-r px-5 sm:flex-none pointer-coarse:h-11">
            {v.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      {state.view !== "about" && (
        <div className="msi-line flex h-9 min-w-0 items-center justify-between gap-4 border-b px-3 text-sm sm:border-b-0 pointer-coarse:h-11">
          <p aria-live="polite" className="min-w-0 truncate tabular-nums">
            {filtered ? `${shown} of ${total} studios` : `${total} studios`}
            {place && ` in ${place}`}
          </p>
          {filtered && (
            <Button variant="link" className="min-w-11 px-0" onClick={() => go({ q: "", country: "", city: "", saved: false })}>
              Clear
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
