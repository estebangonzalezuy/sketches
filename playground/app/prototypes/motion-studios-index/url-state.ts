import type { SortKey, UrlState, View } from "./types";

export const EMPTY: UrlState = {
  q: "", country: "", city: "", saved: false, view: "table", sort: "name", studio: "",
};

const TEXT_KEYS = ["q", "country", "city", "studio"] as const;
const VIEWS: View[] = ["table", "columns", "map", "about"];
const SORTS: SortKey[] = ["name", "city", "country"];

export function parseSearch(search: string): UrlState {
  const p = new URLSearchParams(search);
  const state = { ...EMPTY, saved: p.has("saved") };
  for (const k of TEXT_KEYS) state[k] = p.get(k) ?? "";
  state.view = VIEWS.find((v) => v === p.get("view")) ?? EMPTY.view;
  state.sort = SORTS.find((s) => s === p.get("sort")) ?? EMPTY.sort;
  return state;
}

/** Only what differs from the default goes in the URL. "" when nothing does. */
export function toSearch(state: UrlState): string {
  const p = new URLSearchParams();
  if (state.view !== EMPTY.view) p.set("view", state.view);
  if (state.sort !== EMPTY.sort) p.set("sort", state.sort);
  for (const k of TEXT_KEYS) if (state[k]) p.set(k, state[k]);
  if (state.saved) p.set("saved", "1");
  const s = p.toString();
  return s ? `?${s}` : "";
}
