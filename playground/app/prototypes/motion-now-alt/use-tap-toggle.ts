"use client";

import { useEffect, useState } from "react";

const PULSE_MS = 1500;

/**
 * The touch stand-in for hover: a tap (touch only) switches the element's hover look on for a
 * moment, long enough for the title's colour run, then off again. Spread the result on the
 * element; alt.css styles `[data-on]`.
 */
export function useTapToggle() {
  const [at, setAt] = useState(0);
  useEffect(() => {
    if (!at) return;
    const id = setTimeout(() => setAt(0), PULSE_MS);
    return () => clearTimeout(id);
  }, [at]);
  return {
    "data-on": at ? true : undefined,
    onPointerUp: (e: React.PointerEvent) => {
      if (e.pointerType === "touch") setAt(e.timeStamp || 1);
    },
  };
}
