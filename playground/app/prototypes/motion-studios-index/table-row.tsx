"use client";

import { memo } from "react";
import { StarIcon } from "lucide-react";
import type { Studio } from "./types";
import { setMark } from "./use-marks";

/** Row number, studio, city (with the country on phones), country, website, star. */
export const TABLE_GRID =
  "grid grid-cols-[2.5rem_minmax(0,1fr)_minmax(0,1fr)_2.75rem] sm:grid-cols-[3rem_minmax(0,5fr)_minmax(0,4fr)_minmax(0,3fr)_2.75rem] lg:grid-cols-[3rem_minmax(0,5fr)_minmax(0,4fr)_minmax(0,3fr)_minmax(0,4fr)_2.75rem]";

type Props = { studio: Studio; row: number; current: boolean; saved: boolean; onOpen: (slug: string) => void };

export const TableRow = memo(function TableRow({ studio, row, current, saved, onOpen }: Props) {
  const flag = current ? "" : undefined;
  return (
    <li className={`msi-item msi-line border-b ${TABLE_GRID}`} data-current={flag}>
      <span aria-hidden className="msi-num">
        {row}
      </span>
      <button
        type="button"
        data-item
        aria-current={current || undefined}
        onClick={() => onOpen(studio.slug)}
        className="col-span-2 grid scroll-mt-32 sm:scroll-mt-20 grid-cols-subgrid text-left sm:col-span-3 lg:col-span-4"
      >
        <span className="msi-cell flex font-bold">
          <span className="truncate">{studio.name}</span>
        </span>
        <span className="msi-cell flex">
          <span className="truncate">
            {studio.cities.join(", ")}
            <span className="sm:hidden">
              {studio.cities.length > 0 && studio.countries.length > 0 && ", "}
              {studio.countries.join(", ")}
            </span>
          </span>
        </span>
        <span className="msi-cell flex max-sm:hidden">
          <span className="truncate">{studio.countries.join(", ")}</span>
        </span>
        <span className="msi-cell flex max-lg:hidden">
          <span className="truncate">{studio.domain}</span>
        </span>
      </button>
      <button
        type="button"
        aria-label={`Save ${studio.name}`}
        aria-pressed={saved}
        onClick={() => setMark(studio.slug, { saved: !saved })}
        className="msi-meta flex items-center justify-center text-muted-foreground aria-pressed:text-current"
      >
        <StarIcon className={`size-4 ${saved ? "fill-current" : ""}`} />
      </button>
    </li>
  );
});
