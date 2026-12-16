"use client";

import { useSyncExternalStore } from "react";

export type Tab = "report" | "takeaways";
export const TAKEAWAYS_HASH = "#takeaways";

function subscribe(cb: () => void) {
  addEventListener("hashchange", cb);
  return () => removeEventListener("hashchange", cb);
}

/** The open tab, from the URL hash (`#takeaways`), so it can be linked; the server renders the report. */
export function useTab(): Tab {
  return useSyncExternalStore(
    subscribe,
    () => (location.hash === TAKEAWAYS_HASH ? "takeaways" : "report"),
    () => "report",
  );
}
