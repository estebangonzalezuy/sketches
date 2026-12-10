"use client";

import { useState } from "react";

/**
 * The touch stand-in for hover: a tap (touch only) switches the element's hover look on,
 * the next tap switches it off. Spread the result on the element; alt.css styles `[data-on]`.
 */
export function useTapToggle() {
  const [on, setOn] = useState(false);
  return {
    "data-on": on || undefined,
    onPointerUp: (e: React.PointerEvent) => {
      if (e.pointerType === "touch") setOn((v) => !v);
    },
  };
}
