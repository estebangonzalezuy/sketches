"use client";

import { useCallback, useMemo } from "react";
import { ArrowDownIcon } from "lucide-react";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { studios } from "./data";
import { facetOptions, sortStudios } from "./filters";
import { onItemKeys } from "./item-keys";
import { TABLE_GRID, TableRow } from "./table-row";
import type { FacetKey, Marks, SortKey, Studio, UrlState } from "./types";
import type { Go } from "./use-url-state";

const FACETS: { key: FacetKey; label: string; all: string }[] = [
  { key: "country", label: "Country", all: "All countries" },
  { key: "city", label: "City", all: "All cities" },
];
const HEADS: { key: SortKey; label: string }[] = [
  { key: "name", label: "Studio" },
  { key: "city", label: "City" },
  { key: "country", label: "Country" },
];

type Props = { results: Studio[]; state: UrlState; go: Go; marks: Marks };

export function TableView({ results, state, go, marks }: Props) {
  const rows = useMemo(() => sortStudios(results, state.sort), [results, state.sort]);
  const open = useCallback((slug: string) => go({ studio: slug }), [go]);
  const { q, country, city } = state;
  const options = useMemo(
    () => FACETS.map((f) => facetOptions(studios, { q, country, city }, f.key)),
    [q, country, city],
  );
  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <div className="grid shrink-0 grid-cols-2 gap-2 px-4 py-2 sm:flex">
        {FACETS.map((f, i) => (
          <NativeSelect
            key={f.key}
            aria-label={f.label}
            value={state[f.key]}
            // A city from the previous country would leave the table empty.
            onChange={(e) => go(f.key === "country" ? { country: e.target.value, city: "" } : { city: e.target.value })}
            className="w-full sm:w-52"
          >
            <NativeSelectOption value="">{f.all}</NativeSelectOption>
            {options[i].map((o) => (
              <NativeSelectOption key={o.value} value={o.value}>{`${o.value} (${o.count})`}</NativeSelectOption>
            ))}
          </NativeSelect>
        ))}
      </div>
      <div className="flex shrink-0 border-b border-border pr-11 pl-4 text-sm">
        <div role="group" aria-label="Sort by" className={`flex flex-1 gap-5 ${TABLE_GRID}`}>
          {HEADS.map((h) => (
            <button
              key={h.key}
              type="button"
              aria-pressed={state.sort === h.key}
              onClick={() => go({ sort: h.key })}
              className="flex min-h-8 min-w-11 items-center gap-1 text-muted-foreground aria-pressed:text-foreground pointer-coarse:min-h-11"
            >
              {h.label}
              {state.sort === h.key && <ArrowDownIcon className="size-3" />}
            </button>
          ))}
        </div>
      </div>
      <ul
        // Remounting on new filters starts the list from the top.
        key={`${q}|${country}|${city}|${state.saved}|${state.sort}`}
        data-column
        onKeyDown={onItemKeys}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
      >
        {rows.map((s) => (
          <TableRow
            key={s.slug}
            studio={s}
            current={s.slug === state.studio}
            saved={Boolean(marks[s.slug]?.saved)}
            onOpen={open}
          />
        ))}
        {rows.length === 0 && <li className="p-4">No studios match.</li>}
      </ul>
    </div>
  );
}
