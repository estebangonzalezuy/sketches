/**
 * Typographic arrangements for the contents tiles, after the name tiles on the moodboard:
 * text round a circle, repeated, rotated, set on four sides, stacked big.
 */
export type TileStyle = "circle" | "repeat" | "diagonal" | "sides" | "stack" | "glyph";

export function TileType({ text, style, id }: { text: string; style: TileStyle; id: string }) {
  if (style === "circle") {
    const t = `${text} · ${text} · `;
    return (
      <svg viewBox="0 0 100 100" className="size-full" aria-hidden>
        <defs>
          <path id={`c-${id}`} d="M50,50 m-33,0 a33,33 0 1,1 66,0 a33,33 0 1,1 -66,0" />
        </defs>
        <text className="fill-current text-[10.5px] font-bold uppercase" textLength={207} lengthAdjust="spacingAndGlyphs">
          <textPath href={`#c-${id}`}>{t}</textPath>
        </text>
      </svg>
    );
  }
  if (style === "repeat") {
    return (
      <div aria-hidden className="flex size-full flex-col justify-center text-[clamp(0.9rem,1.6vw,1.2rem)] leading-[0.95] font-bold">
        {Array.from({ length: 7 }, (_, i) => (
          <span key={i} className="truncate">{text}</span>
        ))}
      </div>
    );
  }
  if (style === "diagonal") {
    return (
      <div aria-hidden className="grid size-full place-items-center">
        <span className="-rotate-45 text-[clamp(1.5rem,3vw,2.25rem)] leading-none font-bold whitespace-nowrap uppercase">{text}</span>
      </div>
    );
  }
  if (style === "sides") {
    const cls = "absolute text-[clamp(0.7rem,1.2vw,0.95rem)] font-bold uppercase whitespace-nowrap";
    return (
      <div aria-hidden className="relative size-full">
        <span className={`${cls} top-0 left-1/2 -translate-x-1/2`}>{text}</span>
        <span className={`${cls} bottom-0 left-1/2 -translate-x-1/2 rotate-180`}>{text}</span>
        <span className={`${cls} top-1/2 left-0 origin-center -translate-x-[42%] -translate-y-1/2 -rotate-90`}>{text}</span>
        <span className={`${cls} top-1/2 right-0 origin-center translate-x-[42%] -translate-y-1/2 rotate-90`}>{text}</span>
      </div>
    );
  }
  if (style === "glyph") {
    return (
      <div aria-hidden className="grid size-full place-items-center text-[clamp(9rem,20vw,14rem)] leading-[0.6] font-bold">
        {text}
      </div>
    );
  }
  return (
    <div aria-hidden className="flex size-full items-end text-[clamp(1.75rem,4vw,2.75rem)] leading-[0.88] font-bold tracking-tight">
      {text}
    </div>
  );
}
