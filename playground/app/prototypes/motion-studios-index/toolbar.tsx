"use client";

import { SearchIcon, StarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import type { UrlState } from "./types";
import type { Go } from "./use-url-state";

/** The search, laid out like a spreadsheet's formula bar. */
export function Toolbar({ state, go }: { state: UrlState; go: Go }) {
  return (
    <div className="msi-line flex h-11 shrink-0 border-b">
      <InputGroup className="h-full flex-1 border-0">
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
        variant="ghost"
        className="msi-line msi-toggle h-full min-w-11 border-0 border-l px-3"
        aria-label="Saved studios"
        aria-pressed={state.saved}
        onClick={() => go({ saved: !state.saved })}
      >
        <StarIcon className={state.saved ? "fill-current" : ""} />
        <span className="hidden sm:inline">Saved</span>
      </Button>
    </div>
  );
}
