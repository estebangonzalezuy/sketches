/** A small, stable hash of a string: the same specks on the server and in the browser. */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/**
 * A few loose selection squares scattered over a sheet, each blinking on for a moment and
 * off again on its own beat (12 fps, see alt.css). Positions come from `seed`, so they are
 * the same on every render. Decorative.
 */
export function Specks({ seed, count = 3 }: { seed: string; count?: number }) {
  const h = hash(seed);
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const v = hash(`${h}:${i}`);
        const x = 4 + (v % 92);
        const y = 6 + ((v >>> 8) % 88);
        const delay = ((v >>> 16) % 48) * 83; // whole frames
        const beat = 2500 + ((v >>> 4) % 4) * 750;
        return (
          <span
            key={i}
            aria-hidden
            className="mn-speck pointer-events-none absolute size-2 bg-(--mn-sq)"
            style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${delay}ms`, animationDuration: `${beat}ms` }}
          />
        );
      })}
    </>
  );
}
