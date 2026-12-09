/**
 * A measurement, as on a technical drawing: a hairline with end ticks and a mono label,
 * like the "6.34 in" around the type on the moodboard. Vertical ones read bottom-up.
 */
export function Dimension({ label, vertical = false, className = "" }: { label: string; vertical?: boolean; className?: string }) {
  if (vertical) {
    return (
      <div aria-hidden className={`flex flex-col items-center gap-2 ${className}`}>
        <span className="h-px w-3 bg-current" />
        <span className="w-px flex-1 bg-current" />
        <span className="mn-label py-1 whitespace-nowrap [writing-mode:vertical-rl] rotate-180">{label}</span>
        <span className="w-px flex-1 bg-current" />
        <span className="h-px w-3 bg-current" />
      </div>
    );
  }
  return (
    <div aria-hidden className={`flex items-center gap-2 ${className}`}>
      <span className="h-3 w-px bg-current" />
      <span className="h-px flex-1 bg-current" />
      <span className="mn-label px-1 whitespace-nowrap">{label}</span>
      <span className="h-px flex-1 bg-current" />
      <span className="h-3 w-px bg-current" />
    </div>
  );
}
