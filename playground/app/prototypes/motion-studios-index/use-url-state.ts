"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import type { UrlState } from "./types";
import { parseSearch, toSearch } from "./url-state";

const CHANGE = "msi:urlchange";

function subscribe(cb: () => void) {
  window.addEventListener("popstate", cb);
  window.addEventListener(CHANGE, cb);
  return () => {
    window.removeEventListener("popstate", cb);
    window.removeEventListener(CHANGE, cb);
  };
}

/** The URL query is the only state for filters and views, so every view can be shared. */
export function useUrlState() {
  const search = useSyncExternalStore(subscribe, () => window.location.search, () => "");
  const state = useMemo(() => parseSearch(search), [search]);

  /** Filters replace the history entry; opening a view pushes one, so Back works. */
  const go = useCallback((patch: Partial<UrlState>, mode: "push" | "replace" = "replace") => {
    const next = window.location.pathname + toSearch({ ...parseSearch(window.location.search), ...patch });
    window.history[mode === "push" ? "pushState" : "replaceState"](null, "", next);
    window.dispatchEvent(new Event(CHANGE));
  }, []);

  return { state, go };
}

export type Go = ReturnType<typeof useUrlState>["go"];
