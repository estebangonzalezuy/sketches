"use client";

import { useMemo, useState } from "react";
import { ArrowLeftIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { byCount, citiesIn } from "./cities";
import { ColumnList } from "./column-list";
import { facetOptions, filterStudios } from "./filters";
import { onItemKeys } from "./item-keys";
import type { Studio, UrlState } from "./types";
import type { Go } from "./use-url-state";

type Props = { pool: Studio[]; results: Studio[]; state: UrlState; go: Go };

const LEVELS = ["Countries", "Cities", "Studios"];

/** Country, then city, then studio. `pool` is every studio the search and Saved allow. */
export function ColumnsView({ pool, results, state, go }: Props) {
  const { country, city } = state;
  const [level, setLevel] = useState(city ? 2 : country ? 1 : 0);
  const shownLevel = country ? level : 0;

  const countries = useMemo(
    () =>
      byCount(facetOptions(pool, { q: "", country, city: "" }, "country")).map((o) => ({ ...o, label: o.value })),
    [pool, country],
  );
  const cities = useMemo(() => {
    if (!country) return [];
    const inCountry = filterStudios(pool, { q: "", country, city: "" });
    return [
      { value: "", label: "All cities", count: inCountry.length },
      ...citiesIn(country, pool).map((o) => ({ ...o, label: o.value })),
    ];
  }, [pool, country]);
  const list = useMemo(
    () => (country ? results.map((s) => ({ value: s.slug, label: s.name })) : []),
    [results, country],
  );

  const back = () => {
    if (shownLevel === 1) go({ country: "", city: "" });
    else go({ city: "" });
    setLevel(shownLevel - 1);
  };

  return (
    <div className="flex min-w-0 flex-1 flex-col" onKeyDown={onItemKeys}>
      {shownLevel > 0 && (
        <div className="shrink-0 border-b border-border px-2 md:hidden">
          <Button variant="ghost" onClick={back}>
            <ArrowLeftIcon />
            {shownLevel === 1 ? LEVELS[0] : country}
          </Button>
        </div>
      )}
      <div className="flex min-h-0 flex-1">
        <ColumnList
          label={LEVELS[0]}
          items={countries}
          current={country}
          active={shownLevel === 0}
          onPick={(value) => {
            go({ country: value, city: "" });
            setLevel(1);
          }}
        />
        <ColumnList
          key={`cities-${country}`}
          label={LEVELS[1]}
          items={cities}
          current={country ? city : "-"}
          active={shownLevel === 1}
          onPick={(value) => {
            go({ city: value });
            setLevel(2);
          }}
        />
        <ColumnList
          key={`studios-${country}-${city}`}
          label={LEVELS[2]}
          items={list}
          current={state.studio}
          active={shownLevel === 2}
          onPick={(slug) => go({ studio: slug })}
        />
      </div>
    </div>
  );
}
