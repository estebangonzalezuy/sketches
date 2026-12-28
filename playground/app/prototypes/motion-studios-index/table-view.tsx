"use client";

import { useCallback, useLayoutEffect, useMemo, useRef } from "react";
import { studios } from "./data";
import { facetOptions, sortStudios } from "./filters";
import { onItemKeys } from "./item-keys";
import { TableHead } from "./table-head";
import { TableRow } from "./table-row";
import type { Marks, Studio, UrlState } from "./types";
import type { Go } from "./use-url-state";

type Props = { results: Studio[]; state: UrlState; go: Go; marks: Marks };

export function TableView({ results, state, go, marks }: Props) {
  const rows = useMemo(() => sortStudios(results, state.sort), [results, state.sort]);
  const open = useCallback((slug: string) => go({ studio: slug }), [go]);
  const { q, country, city, saved, sort } = state;
  const options = useMemo(
    () => ({
      country: facetOptions(studios, { q, country, city }, "country"),
      city: facetOptions(studios, { q, country, city }, "city"),
    }),
    [q, country, city],
  );
  // New filters start the list from the top.
  const boxRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (boxRef.current) boxRef.current.scrollTop = 0;
  }, [q, country, city, saved, sort]);
  return (
    <div ref={boxRef} className="min-w-0 flex-1 overflow-y-auto overscroll-contain">
      <TableHead state={state} go={go} options={options} />
      <ul data-column onKeyDown={onItemKeys}>
        {rows.map((s, i) => (
          <TableRow
            key={s.slug}
            studio={s}
            row={i + 1}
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
