/** Displacement amounts (px): soft boil for text, charts and art. */
const SOFT = { id: "mn-boil-s", freq: 0.09, scale: 2 };

/**
 * Ink: the title treatment (after the "What the tech!" marker pieces). The letters are
 * thickened a touch (ink bleed), bent by a slow wobble, their edges bitten by coarse
 * noise, then softened and cut back to a hard edge (blur + alpha threshold), so the
 * bites read as blobby marker ink, not fuzz. Sizes: `l` for type over ~100 px, `m` ~50–100 px,
 * `s` for headlines and small display type (brand.css picks one per element and breakpoint).
 */
const INK = [
  { id: "mn-ink-l", dilate: 1, wobble: 6, edge: 0.11, rough: 6, blur: 1.4 },
  { id: "mn-ink-m", dilate: 0.5, wobble: 4, edge: 0.15, rough: 4, blur: 0.9 },
  { id: "mn-ink-s", dilate: 0, wobble: 2, edge: 0.22, rough: 2, blur: 0.45 },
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
              <feGaussianBlur in="bitten" stdDeviation={k.blur} result="soft" />
              <feComponentTransfer in="soft">
                <feFuncA type="linear" slope={6} intercept={-2.5} />
              </feComponentTransfer>
            </filter>
          )),
        )}
      </defs>
    </svg>
  );
}
