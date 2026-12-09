/**
 * Print marks: crop marks at the corners of a sheet and a registration mark. They say the
 * document is still being made. Decorative, hidden from assistive tech.
 */
type Side = "top" | "bottom";
type Edge = "left" | "right";
const CORNERS: [Side, Edge][] = [["top", "left"], ["top", "right"], ["bottom", "right"], ["bottom", "left"]];
const LEN = 12;
const GAP = 4;

/** Crop marks: two hairlines at each corner of the box, continuing its edges outward. */
export function CropMarks({ inset = 16 }: { inset?: number }) {
  return (
    <div aria-hidden className="pointer-events-none absolute" style={{ inset }}>
      {CORNERS.flatMap(([y, x]) => [
        <span key={`${y}${x}h`} className="absolute h-px bg-current" style={{ [y]: 0, [x]: -(LEN + GAP), width: LEN }} />,
        <span key={`${y}${x}v`} className="absolute w-px bg-current" style={{ [x]: 0, [y]: -(LEN + GAP), height: LEN }} />,
      ])}
    </div>
  );
}

export function RegistrationMark({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={`size-5 ${className}`} fill="none" stroke="currentColor" strokeWidth="1">
      <circle cx="12" cy="12" r="6" />
      <path d="M12 0v24M0 12h24" />
    </svg>
  );
}

/** A row of tiny technical labels, spread across the sheet like a printer's slug line. */
export function SlugLine({ items, className = "" }: { items: string[]; className?: string }) {
  return (
    <div className={`mn-label flex flex-wrap justify-between gap-x-4 gap-y-1 ${className}`}>
      {items.map((t) => (
        <span key={t}>{t}</span>
      ))}
    </div>
  );
}
