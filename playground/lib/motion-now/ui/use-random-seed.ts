"use client";

import { useSyncExternalStore } from "react";

let seed: number | null = null;
const noop = () => () => {};

/**
 * A seed picked once per page load in the browser (so every visit paints a different
 * poster); the server and the first hydration pass use `fallback`, so markup matches.
 */
export function useRandomSeed(fallback: number): number {
  return useSyncExternalStore(
    noop,
    () => (seed ??= Math.floor(Math.random() * 100000) + 1),
    () => fallback,
  );
}
