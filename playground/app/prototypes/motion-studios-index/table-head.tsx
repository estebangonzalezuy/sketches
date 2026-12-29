"use client";

import { ArrowDownIcon, ListFilterIcon } from "lucide-react";
import { TABLE_GRID } from "./table-row";
import type { FacetKey, FacetOption, SortKey, UrlState } from "./types";
import type { Go } from "./use-url-state";

const ALL: Record<FacetKey, string> = { country: "All countries", city: "All cities" };
const LETTER = "msi-line flex h-6 items-center justify-center border-r";

type Props = { state: UrlState; go: Go; options: Record<FacetKey, FacetOption[]> };

/** Column letters, then the header row: each name sorts, and City and Country also filter. */
export function TableHead({ state, go, options }: Props) {
  const sort = (key: SortKey, label: string) => (
    <button
      type="button"
      aria-label={`Sort by ${label}`}
      aria-pressed={state.sort === key}
      onClick={() => go({ sort: key })}
      className="flex min-h-9 min-w-0 flex-1 items-center gap-1 px-2 text-left font-bold pointer-coarse:min-h-11"
    >
      <span className="truncate">{label}</span>
      {state.sort === key && <ArrowDownIcon className="size-3 shrink-0" />}
    </button>
  );
  const filter = (key: FacetKey, label: string) => (
    <span className="msi-filter relative flex shrink-0 items-center justify-between gap-2 max-sm:h-11 max-sm:min-w-0 max-sm:flex-1 max-sm:px-3 sm:w-9 sm:justify-center sm:pointer-coarse:w-11" data-on={state[key] ? "" : undefined}>
      <span className="truncate sm:hidden">{state[key] || ALL[key]}</span>
      <ListFilterIcon className="size-4 shrink-0" />
      {/* The real select lies over the icon, so phones open their own picker. */}
      <select
        aria-label={`Filter by ${label}`}
        value={state[key]}
        // A city from the previous country would leave the table empty.
        onChange={(e) => go(key === "country" ? { country: e.target.value, city: "" } : { city: e.target.value })}
        className="absolute inset-0 w-full cursor-pointer opacity-0"
      >
        <option value="">{ALL[key]}</option>
        {options[key].map((o) => (
          <option key={o.value} value={o.value}>{`${o.value} (${o.count})`}</option>
        ))}
      </select>
    </span>
  );
  return (
    <div className="sticky top-0 z-10 text-sm">
      <div className="msi-head msi-line flex divide-x divide-[var(--msi-rule)] border-b sm:hidden">
        {filter("country", "Country")}
        {filter("city", "City")}
      </div>
      <div aria-hidden className={`msi-head msi-line border-b ${TABLE_GRID}`}>
        <span className={LETTER} />
        <span className={LETTER}>A</span>
        <span className={LETTER}>B</span>
        <span className={`${LETTER} max-sm:hidden`}>C</span>
        <span className={`${LETTER} max-lg:hidden`}>D</span>
      </div>
      <div role="group" aria-label="Sort and filter" className={`msi-names msi-line border-b ${TABLE_GRID}`}>
        <span className="msi-line border-r" />
        <span className="msi-line flex min-w-0 border-r">{sort("name", "Studio")}</span>
        <span className="msi-line flex min-w-0 border-r">
          {sort("city", "City")}
          <span className="flex max-sm:hidden">{filter("city", "City")}</span>
          <span className="flex min-w-0 sm:hidden">{sort("country", "Country")}</span>
        </span>
        <span className="msi-line flex min-w-0 border-r max-sm:hidden">
          {sort("country", "Country")}
          {filter("country", "Country")}
        </span>
        <span className="msi-line flex items-center border-r px-2 font-bold max-lg:hidden">Website</span>
      </div>
    </div>
  );
}
