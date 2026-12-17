/** Displacement amounts (px): soft boil for text, charts and art. */
export const SOFT = { id: "mn-boil-s", freq: 0.09, scale: 2 };

/**
 * Ink: the title treatment (after the "What the tech!" marker pieces). The letters are
 * barely roughened, then sampled on a block grid (one dot per `px` block, dilated
 * back into squares), so the edge steps in small pixels; a light blur + alpha threshold
 * rounds the corners of the steps. Each of the three seeds also shifts the grid, so the
 * pixels themselves flicker (brand.css swaps seeds every 3 frames) while the letters stay
 * put. Sizes: `l` for type over ~100 px, `m` ~50–100 px, `s` for headlines and small
 * display type (brand.css picks one per element and breakpoint).
 */
export const INK = [
  { id: "mn-ink-l", dilate: 0, wobble: 0, edge: 0.06, rough: 1.5, px: 6, round: 2 },
  { id: "mn-ink-m", dilate: 0, wobble: 0, edge: 0.08, rough: 1, px: 4, round: 1.4 },
  { id: "mn-ink-s", dilate: 0, wobble: 0, edge: 0.1, rough: 0.5, px: 2, round: 0.6 },
  // small labels set in bold: a finer pixel than `s`
  { id: "mn-ink-xs", dilate: 0, wobble: 0, edge: 0.1, rough: 0.4, px: 1.4, round: 0.5 },
];

/** Grid shift per seed, as fractions of a block: a different pixel phase on every frame. */
const SHIFT = [
  [0, 0],
  [0.5, 0.33],
  [0.33, 0.67],
];


/**
 * The boil filters (see brand.css): three seeds per kind, swapped at 12 fps by CSS, so
 * every edge is re-traced each frame. Mount once inside .mn-root.
 */
const cell = (px: number, seed: number, axis: 0 | 1) => Math.round(px * SHIFT[seed][axis] * 10) / 10;

export function BoilFilters() {
  return (
    <svg aria-hidden className="mn-boil-defs pointer-events-none absolute size-0 overflow-hidden">
      <defs>
        {[0, 1, 2].map((i) => (
          <filter key={`s${i}`} id={`${SOFT.id}${i}`} x="-4%" y="-4%" width="108%" height="108%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency={SOFT.freq} numOctaves={2} seed={i * 7 + 3} result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale={SOFT.scale} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        ))}
        {INK.flatMap((k) =>
          [0, 1, 2].map((i) => (
            <filter key={k.id + i} id={`${k.id}${i}`} x="-6%" y="-10%" width="112%" height="120%" colorInterpolationFilters="sRGB">
              <feMorphology in="SourceGraphic" operator={k.dilate < 0 ? "erode" : "dilate"} radius={Math.abs(k.dilate)} result="fat" />
              <feTurbulence type="fractalNoise" baseFrequency={0.012} numOctaves={1} seed={i * 11 + 5} result="slow" />
              <feDisplacementMap in="fat" in2="slow" scale={k.wobble} xChannelSelector="R" yChannelSelector="G" result="bent" />
              <feTurbulence type="fractalNoise" baseFrequency={k.edge} numOctaves={2} seed={i * 13 + 2} result="grain" />
              <feDisplacementMap in="bent" in2="grain" scale={k.rough} xChannelSelector="R" yChannelSelector="G" result="bitten" />
              <feFlood x={cell(k.px, i, 0)} y={cell(k.px, i, 1)} width="1" height="1" floodColor="#000" result="dot" />
              <feOffset in="dot" dx={0} dy={0} x={cell(k.px, i, 0)} y={cell(k.px, i, 1)} width={k.px} height={k.px} result="cell" />
              <feTile in="cell" result="grid" />
              <feComposite in="bitten" in2="grid" operator="in" result="dots" />
              <feMorphology in="dots" operator="dilate" radius={k.px / 2} result="blocks" />
              <feGaussianBlur in="blocks" stdDeviation={k.round} result="soft" />
              <feComponentTransfer in="soft">
                <feFuncA type="linear" slope={8} intercept={-3.6} />
              </feComponentTransfer>
            </filter>
          )),
        )}
      </defs>
    </svg>
  );
}
