/** Displacement amounts (px): soft boil for text, charts and art. */
const SOFT = { id: "mn-boil-s", freq: 0.09, scale: 2 };

/**
 * Ink: the title treatment (after the "What the tech!" marker pieces). The letters are
 * thickened a touch, bent by a slow wobble and bitten by coarse noise, then sampled on a
 * block grid (one dot per `px` block, dilated back into squares), so the edge steps in
 * chunky pixels. A light blur + alpha threshold rounds the corners of those steps. Sizes:
 * `l` for type over ~100 px, `m` ~50–100 px, `s` for headlines and small display type
 * (brand.css picks one per element and breakpoint).
 */
const INK = [
  { id: "mn-ink-l", dilate: 0.5, wobble: 5, edge: 0.04, rough: 5, px: 6, round: 1.4 },
  { id: "mn-ink-m", dilate: 0, wobble: 4, edge: 0.06, rough: 3.5, px: 4, round: 1 },
  { id: "mn-ink-s", dilate: 0, wobble: 2, edge: 0.09, rough: 1.5, px: 2, round: 0.5 },
];

/**
 * The boil filters (see brand.css): three seeds per kind, swapped at 12 fps by CSS, so
 * every edge is re-traced each frame. Mount once inside .mn-root.
 */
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
              <feMorphology in="SourceGraphic" operator="dilate" radius={k.dilate} result="fat" />
              <feTurbulence type="fractalNoise" baseFrequency={0.012} numOctaves={1} seed={i * 11 + 5} result="slow" />
              <feDisplacementMap in="fat" in2="slow" scale={k.wobble} xChannelSelector="R" yChannelSelector="G" result="bent" />
              <feTurbulence type="fractalNoise" baseFrequency={k.edge} numOctaves={2} seed={i * 13 + 2} result="grain" />
              <feDisplacementMap in="bent" in2="grain" scale={k.rough} xChannelSelector="R" yChannelSelector="G" result="bitten" />
              <feFlood x="0" y="0" width="1" height="1" floodColor="#000" result="dot" />
              <feOffset in="dot" dx={0} dy={0} width={k.px} height={k.px} result="cell" />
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
