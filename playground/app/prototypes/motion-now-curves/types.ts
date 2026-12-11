/** A CSS-style cubic-bezier: the two control points (x1, y1) and (x2, y2). */
export type Bezier = [number, number, number, number];

export type AnimKey = "chart" | "stack" | "scroll" | "wave";

/** One animation's settings, as the render scripts read them from curves.json. */
export type AnimSetting = { bezier: Bezier; seconds: number };
export type CurvesFile = Record<AnimKey, AnimSetting>;
