"use client";

import { SearchIcon, StarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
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

export function Toolbar({ state, go, shown, total }: Props) {
  const place = [state.country, state.city].filter(Boolean).join(", ");
  const filtered = Boolean(state.q || place || state.saved);
  return (
    <div className="shrink-0 border-b border-foreground px-4 pt-2">
      <div className="flex flex-wrap items-center gap-2">
        <ToggleGroup
          type="single"
          value={state.view}
          onValueChange={(view) => view && go({ view: view as View }, "push")}
          aria-label="View"
          className="w-full sm:w-auto"
        >
          {VIEWS.map((v) => (
            <ToggleGroupItem key={v.view} value={v.view} className="flex-1 sm:flex-none pointer-coarse:h-11">
              {v.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        {state.view !== "about" && (
          <div className="flex min-w-0 flex-1 gap-2">
            <InputGroup className="pointer-coarse:h-11">
              <InputGroupAddon>
                <SearchIcon />
              </InputGroupAddon>
              <InputGroupInput
                type="search"
                aria-label="Search studios"
                placeholder="Name, city or website"
                value={state.q}
                onChange={(e) => go({ q: e.target.value })}
                onKeyDown={(e) => e.key === "Escape" && go({ q: "" })}
              />
            </InputGroup>
            <Button
              variant={state.saved ? "default" : "outline"}
              size="icon"
              className="sm:w-auto sm:px-2.5"
              aria-label="Saved studios"
              aria-pressed={state.saved}
              onClick={() => go({ saved: !state.saved })}
            >
              <StarIcon className={state.saved ? "fill-current" : ""} />
              <span className="hidden sm:inline">Saved</span>
            </Button>
          </div>
        )}
      </div>
      {state.view === "about" ? (
        <div className="h-2" />
      ) : (
        <div className="flex h-11 items-center justify-between gap-4 text-sm sm:h-9">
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
