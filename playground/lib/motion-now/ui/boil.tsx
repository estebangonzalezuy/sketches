/** Displacement amounts (px): strong for display type, soft for text, charts and art. */
const SETS = [
  { id: "mn-boil-", freq: 0.06, scale: 4 },
  { id: "mn-boil-s", freq: 0.09, scale: 2 },
];

/**
 * The boil filters (see brand.css): fractal noise pushes every edge a few pixels, three
 * seeds per strength, swapped at 12 fps by CSS. Mount once inside .mn-root.
 */
export function BoilFilters() {
  return (
    <svg aria-hidden className="mn-boil-defs pointer-events-none absolute size-0 overflow-hidden">
      <defs>
        {SETS.flatMap((set) =>
          [0, 1, 2].map((i) => (
            <filter key={set.id + i} id={`${set.id}${i}`} x="-4%" y="-4%" width="108%" height="108%" colorInterpolationFilters="sRGB">
              <feTurbulence type="fractalNoise" baseFrequency={set.freq} numOctaves={2} seed={i * 7 + 3} result="noise" />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale={set.scale} xChannelSelector="R" yChannelSelector="G" />
            </filter>
          )),
        )}
      </defs>
    </svg>
  );
}
