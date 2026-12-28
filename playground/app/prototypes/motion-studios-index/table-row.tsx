"use client";

import { memo } from "react";
import { StarIcon } from "lucide-react";
import type { Studio } from "./types";
import { setMark } from "./use-marks";

export const TABLE_GRID = "sm:grid sm:grid-cols-[minmax(0,5fr)_minmax(0,4fr)_minmax(0,3fr)] sm:gap-x-4";

type Props = { studio: Studio; current: boolean; saved: boolean; onOpen: (slug: string) => void };

/** One line on desktop, name over place on phones. */
export const TableRow = memo(function TableRow({ studio, current, saved, onOpen }: Props) {
  const flag = current ? "" : undefined;
  return (
    <li className="msi-item flex border-b border-border" data-current={flag}>
      <button
        type="button"
        data-item
        data-current={flag}
        aria-current={current || undefined}
        onClick={() => onOpen(studio.slug)}
        className={`min-w-0 flex-1 items-center py-1 pl-4 text-left ${TABLE_GRID}`}
      >
        <span className="block truncate font-bold">{studio.name}</span>
        <span className="msi-meta block truncate text-sm text-muted-foreground sm:text-base">
          {studio.cities.join(", ")}
          <span className="sm:hidden">
            {studio.cities.length > 0 && studio.countries.length > 0 && ", "}
            {studio.countries.join(", ")}
          </span>
        </span>
        <span className="msi-meta hidden truncate text-muted-foreground sm:block">{studio.countries.join(", ")}</span>
      </button>
      <button
        type="button"
        aria-label={`Save ${studio.name}`}
        aria-pressed={saved}
        onClick={() => setMark(studio.slug, { saved: !saved })}
        className="msi-meta flex w-11 shrink-0 items-center justify-center text-muted-foreground aria-pressed:text-current"
      >
        <StarIcon className={`size-4 ${saved ? "fill-current" : ""}`} />
      </button>
    </li>
  );
});
