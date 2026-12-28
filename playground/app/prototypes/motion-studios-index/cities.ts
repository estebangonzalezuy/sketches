import type { FacetOption, Studio } from "./types";

/** Cities of one country, by number of studios. */
export function citiesIn(country: string, studios: Studio[]): FacetOption[] {
  const counts = new Map<string, number>();
  for (const s of studios) {
    for (const o of s.offices) {
      if (o.country === country && o.city) counts.set(o.city, (counts.get(o.city) ?? 0) + 1);
    }
  }
  return byCount([...counts].map(([value, count]) => ({ value, count })));
}

export const byCount = (options: FacetOption[]) =>
  [...options].sort((a, b) => b.count - a.count || a.value.localeCompare(b.value, "en"));
