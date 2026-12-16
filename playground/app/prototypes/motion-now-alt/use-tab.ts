"use client";

import { useSyncExternalStore } from "react";
import type { Lang } from "./takeaways-data";

export type Tab = "report" | "takeaways";
export type View = "report" | `takeaways-${Lang}`;

/** The hash of each view: `#takeaways` is English, `#takeaways-es` Spanish. */
export const VIEW_HASH: Record<View, string> = {
  report: "#report",
  "takeaways-en": "#takeaways",
  "takeaways-es": "#takeaways-es",
};

function subscribe(cb: () => void) {
  addEventListener("hashchange", cb);
  return () => removeEventListener("hashchange", cb);
}

function read(): View {
  if (location.hash === VIEW_HASH["takeaways-es"]) return "takeaways-es";
  if (location.hash === VIEW_HASH["takeaways-en"]) return "takeaways-en";
  return "report";
}

/** The open view, from the URL hash, so it can be linked; the server renders the report. */
export function useView(): { tab: Tab; lang: Lang } {
  const v = useSyncExternalStore(subscribe, read, () => "report" as View);
  return v === "report" ? { tab: "report", lang: "en" } : { tab: "takeaways", lang: v === "takeaways-es" ? "es" : "en" };
}
