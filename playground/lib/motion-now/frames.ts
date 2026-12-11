/**
 * The site's clock: everything moves at 12 frames per second, like the illustrations.
 * CSS transitions use stepped ease-out curves (`linear()` with held values), JS loops
 * quantize their time, and delays snap to whole frames so staggered steps land together.
 */
export const FPS = 12;
export const FRAME_MS = 1000 / FPS;

/** The transition lengths the site uses (ms). Each has a `--mn-f<ms>` curve in brand.css. */
export const DURATIONS = [150, 300, 350, 500, 700, 900] as const;

/** Strong ease-out, close to --ease-out-smooth. */
export const easeOut = (t: number) => 1 - (1 - t) ** 4;

/** Seconds (or ms) snapped down to the last 12 fps frame. */
export const onFrame = (t: number, unit: "s" | "ms" = "ms") => {
  const f = unit === "s" ? 1 / FPS : FRAME_MS;
  return Math.floor(t / f + 1e-6) * f;
};

/**
 * Progress (0…1) of a `duration` ms animation `elapsed` ms in, stepped to 12 fps. Never below 0: a
 * requestAnimationFrame timestamp can be a little earlier than the start time read just before it.
 */
export const stepProgress = (elapsed: number, duration: number) =>
  Math.min(1, Math.max(0, onFrame(elapsed) / duration));

/** A delay rounded to whole frames, in ms. */
export const frameDelay = (ms: number) => Math.round(ms / FRAME_MS) * FRAME_MS;

/**
 * A CSS `linear()` that holds each frame then jumps: an eased curve played at 12 fps over
 * `ms`. Frame k holds the eased value at its start; the last step lands on 1 at the end.
 */
export function steppedEase(ms: number, ease = easeOut): string {
  const n = Math.max(1, Math.round(ms / FRAME_MS));
  const pct = (k: number) => `${+((k / n) * 100).toFixed(3)}%`;
  const pts: string[] = [];
  for (let k = 0; k < n; k++) {
    const v = +ease(k / n).toFixed(4);
    pts.push(`${v} ${pct(k)}`, `${v} ${pct(k + 1)}`);
  }
  pts.push("1 100%");
  return `linear(${pts.join(", ")})`;
}

/** The brand.css block that defines every `--mn-f<ms>` curve. */
export function frameCurvesCss(): string {
  return DURATIONS.map((d) => `  --mn-f${d}: ${steppedEase(d)};`).join("\n");
}
