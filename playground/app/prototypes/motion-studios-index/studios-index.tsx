"use client";

import { useCallback, useDeferredValue, useMemo } from "react";
import "./index.css";
import { AboutView } from "./about-view";
import { CityPanel } from "./city-panel";
import { ColumnsView } from "./columns-view";
import { studios } from "./data";
import { filterStudios } from "./filters";
import { MapView } from "./map-view";
import { SheetBar } from "./sheet-bar";
import { StudioPanel } from "./studio-panel";
import { TableView } from "./table-view";
import { Toolbar } from "./toolbar";
import { useMarks } from "./use-marks";
import { useUrlState } from "./use-url-state";

export function StudiosIndex() {
  const { state, go } = useUrlState();
  const marks = useMarks();
  const { country, city, saved, view } = state;
  // Typing stays instant; the results catch up right after.
  const q = useDeferredValue(state.q);

  // Every view narrows the same pool: what the search and Saved allow, before any place.
  const pool = useMemo(
    () => filterStudios(studios, { q, country: "", city: "" }).filter((s) => !saved || marks[s.slug]?.saved),
    [q, saved, marks],
  );
  const results = useMemo(() => filterStudios(pool, { q: "", country, city }), [pool, country, city]);
  const studio = state.studio ? studios.find((s) => s.slug === state.studio) : undefined;

  const close = useCallback(() => go({ studio: "" }), [go]);

  return (
    <main className="msi flex flex-col overflow-hidden">
      {view !== "about" && <Toolbar state={state} go={go} />}
      {view === "about" ? (
        <AboutView />
      ) : (
        <div className="relative flex min-h-0 flex-1">
          {view === "table" && <TableView results={results} state={state} go={go} marks={marks} />}
          {view === "columns" && <ColumnsView pool={pool} results={results} state={state} go={go} />}
          {view === "map" && <MapView pool={pool} state={state} go={go} />}
          {studio ? (
            <StudioPanel studio={studio} mark={marks[studio.slug]} onClose={close} />
          ) : (
            view === "map" &&
            city && (
              <CityPanel
                city={city}
                studios={results}
                onOpen={(slug) => go({ studio: slug })}
                onClose={() => go({ country: "", city: "" })}
              />
            )
          )}
        </div>
      )}
      <SheetBar state={state} go={go} shown={results.length} total={studios.length} />
    </main>
  );
}
