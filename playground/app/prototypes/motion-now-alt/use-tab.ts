"use client";

import { useSyncExternalStore } from "react";
import { useInitialHash } from "@/lib/initial-hash";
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

function viewOf(hash: string): View {
  if (hash === VIEW_HASH["takeaways-es"]) return "takeaways-es";
  if (hash === VIEW_HASH["takeaways-en"]) return "takeaways-en";
  return "report";
}

/** The open view, from the URL hash, so it can be linked. With no hash it is the page's initial hash (a short link like `/mntakeaways`), else the report; the server renders that too. */
export function useView(): { tab: Tab; lang: Lang } {
  const initial = useInitialHash();
  const v = useSyncExternalStore(subscribe, () => viewOf(location.hash || initial), () => viewOf(initial));
  return v === "report" ? { tab: "report", lang: "en" } : { tab: "takeaways", lang: v === "takeaways-es" ? "es" : "en" };
}
