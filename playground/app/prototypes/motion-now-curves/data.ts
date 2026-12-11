import { defineControls } from "@/components/controls";
import type { NumberControl } from "@/components/controls/schema";
import type { AnimKey, AnimSetting, Bezier } from "./types";

export const SLUG = "motion-now-curves";

/** The four animations of the Motion, Now videos, in the order the render scripts use them. */
export const ANIMS: { key: AnimKey; label: string }[] = [
  { key: "chart", label: "Charts" },
  { key: "stack", label: "Stack" },
  { key: "scroll", label: "Scroll" },
  { key: "wave", label: "Wave" },
];

/** Stronger than easeInOutCubic: the curve the videos use by default. */
export const DEFAULT_BEZIER: Bezier = [0.76, 0, 0.24, 1];
const SECONDS: Record<AnimKey, number> = { chart: 0.83, stack: 0.75, scroll: 0.75, wave: 1.33 };

const x = (label: string, d: number): NumberControl => ({ type: "number", label, min: 0, max: 1, step: 0.01, default: d });
const y = (label: string, d: number): NumberControl => ({ type: "number", label, min: -0.5, max: 1.5, step: 0.01, default: d });

function animControls<K extends AnimKey>(k: K, label: string) {
  const [x1, y1, x2, y2] = DEFAULT_BEZIER;
  return {
    [`${k}X1`]: x(`${label} x1`, x1),
    [`${k}Y1`]: y(`${label} y1`, y1),
    [`${k}X2`]: x(`${label} x2`, x2),
    [`${k}Y2`]: y(`${label} y2`, y2),
    [`${k}Seconds`]: { type: "number", label: `${label} length (s)`, min: 0.2, max: 3, step: 0.01, default: SECONDS[k], randomize: false },
  } as Record<`${K}${"X1" | "Y1" | "X2" | "Y2" | "Seconds"}`, NumberControl>;
}

export const controls = defineControls({
  ...animControls("chart", "Charts"),
  ...animControls("stack", "Stack"),
  ...animControls("scroll", "Scroll"),
  ...animControls("wave", "Wave"),
});

export type CurveValues = { [K in keyof typeof controls]: number };
export const POINT_KEYS = ["X1", "Y1", "X2", "Y2"] as const;

export function settingOf(v: CurveValues, k: AnimKey): AnimSetting {
  return {
    bezier: POINT_KEYS.map((p) => v[`${k}${p}`]) as Bezier,
    seconds: v[`${k}Seconds`],
  };
}

/** Preview timing: pause after each move, in seconds. */
export const HOLD = 0.5;
