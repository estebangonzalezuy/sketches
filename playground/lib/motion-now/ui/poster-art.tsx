import { useState } from "react";
import { frameDelay } from "../frames";
import { FlowerMarks } from "./flower";
import { posterBlocks, repaint, toneBlocks } from "../poster-layout";
import { TONES, tone } from "./tone";

const FILL = { a: "var(--mn-a)", b: "var(--mn-b)", ink: "var(--mn-ink)" } as const;

export type FlowerSpot = { x: number; y: number; size: number };

/**
 * The drawn layer of a poster, in module units: the outlines of the blocks come first
 * (the wireframe), then each block fills from the bottom-left, then the flower draws on
 * top. "+" marks sit in the margin. `wire` never fills: a sheet still to be made.
 * With `pcts` (a question's answer shares) the blocks take the answers' colours, in
 * proportion to area: the poster is a chart. `interactive`: pointing at or tapping a
 * block paints, repaints or clears it (see `repaint`).
 */
export function PosterArt({ cols, rows, seed, flower, active, wire = false, density, pcts, interactive = false }: { cols: number; rows: number; seed: number; flower: FlowerSpot; active: boolean; wire?: boolean; density?: number; pcts?: number[]; interactive?: boolean }) {
  const blocks = posterBlocks(cols, rows, seed, density);
  const tones = pcts ? toneBlocks(blocks, pcts) : null;
  const [over, setOver] = useState<Record<string, number | null>>({});
  const key = (i: number) => `${seed}:${i}`;
  const touched = (i: number) => key(i) in over;
  const poke = (i: number) => {
    const base = tones ? tones[i] : null;
    const now = touched(i) ? over[key(i)] : base;
    setOver((o) => ({ ...o, [key(i)]: repaint(now, TONES, Math.random(), Math.random()) }));
  };
  const hair = { stroke: "currentColor", strokeWidth: 1, vectorEffect: "non-scaling-stroke" as const, fill: "none" };
  const marks = [
    ...Array.from({ length: Math.floor(cols / 4) }, (_, i) => [(i + 1) * 4 - 1.5, rows - 0.5]),
    ...Array.from({ length: Math.floor(rows / 4) }, (_, i) => [0.5, (i + 1) * 4 - 1.5]),
    ...Array.from({ length: Math.floor(rows / 4) }, (_, i) => [cols - 0.5, (i + 1) * 4 - 1.5]),
  ];
  return (
    <svg aria-hidden viewBox={`0 0 ${cols} ${rows}`} className="absolute inset-0 size-full" preserveAspectRatio="none">
      {!wire &&
        blocks.map((b, i) => {
          if (touched(i)) {
            const t = over[key(i)];
            return t === null ? null : <rect key={`p${i}:${t}`} x={b.x} y={b.y} width={b.w} height={b.h} fill={tone(t as number)} className="mn-paint" />;
          }
          return b.fill ? (
            <rect
              key={`f${i}`}
              x={b.x}
              y={b.y}
              width={b.w}
              height={b.h}
              fill={tones && tones[i] !== null ? tone(tones[i] as number) : FILL[b.fill]}
              className="transition-transform duration-700"
              style={{ transformBox: "fill-box", transformOrigin: "left bottom", transform: active ? "none" : "scaleY(0)", transitionDelay: `${frameDelay(150 + b.t * 800)}ms` }}
            />
          ) : null;
        })}
      <g className="transition-opacity duration-500" style={{ opacity: active ? 1 : 0 }}>
        <rect x={1} y={1} width={cols - 2} height={rows - 2} {...hair} />
        {blocks.map((b, i) => (
          <g key={`l${i}`}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} {...hair} opacity={0.55} />
            {b.table &&
              Array.from({ length: b.h - 1 }, (_, k) => <line key={k} x1={b.x} x2={b.x + b.w} y1={b.y + k + 1} y2={b.y + k + 1} {...hair} opacity={0.55} />)}
          </g>
        ))}
        {marks.map(([x, y], i) => (
          <path key={i} d={`M${x - 0.22},${y} h0.44 M${x},${y - 0.22} v0.44`} {...hair} />
        ))}
      </g>
      <svg x={flower.x - flower.size / 2} y={flower.y - flower.size / 2} width={flower.size} height={flower.size} viewBox="0 0 100 100" overflow="visible">
        <FlowerMarks active={active} wire={wire} delay={wire ? 0 : 300} />
      </svg>
      {interactive &&
        active &&
        blocks.map((b, i) => (
          <rect key={`h${i}`} x={b.x} y={b.y} width={b.w} height={b.h} fill="transparent" className="cursor-crosshair" onPointerEnter={() => poke(i)} />
        ))}
    </svg>
  );
}
