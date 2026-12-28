import type { FacetKey, FacetOption, Filters, SortKey, Studio } from "./types";

/** Lowercase, no accents: "São Paulo" is found by "sao". */
export const normalize = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

const haystacks = new WeakMap<Studio, string>();
function haystack(s: Studio): string {
  let text = haystacks.get(s);
  if (text === undefined) {
    text = normalize([s.name, ...s.cities, ...s.countries, s.domain ?? ""].join(" "));
    haystacks.set(s, text);
  }
  return text;
}

export function filterStudios(studios: Studio[], f: Filters): Studio[] {
  const words = normalize(f.q).split(/\s+/).filter(Boolean);
  return studios.filter(
    (s) =>
      (!f.country || s.countries.includes(f.country)) &&
      (!f.city || s.cities.includes(f.city)) &&
      words.every((w) => haystack(s).includes(w)),
  );
}

/** Options with the count each would give, keeping the other filters. A selected value always stays listed. */
export function facetOptions(studios: Studio[], f: Filters, key: FacetKey): FacetOption[] {
  const counts = new Map<string, number>();
  if (f[key]) counts.set(f[key], 0);
  for (const s of filterStudios(studios, { ...f, [key]: "" })) {
    for (const v of key === "country" ? s.countries : s.cities) counts.set(v, (counts.get(v) ?? 0) + 1);
  }
  return [...counts]
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => a.value.localeCompare(b.value, "en"));
}

/** `studios` come in name order; ties keep it. Blank places go last. */
export function sortStudios(studios: Studio[], key: SortKey): Studio[] {
  if (key === "name") return studios;
  const value = (s: Studio) => (key === "city" ? s.cities : s.countries)[0];
  return [...studios].sort((a, b) => {
    const [x, y] = [value(a), value(b)];
    if (!x || !y) return Number(!x) - Number(!y);
    return x.localeCompare(y, "en");
  });
}
