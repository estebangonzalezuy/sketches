/** The tile becomes a chip inside a labeled pill, beats through labels, then grows back. */
import { CX, CY, DUR, INK, PILL, ROW, T, TILE } from "./data";
import { inOutCubic, inOutQuint, lerp, outExpo, tween } from "./easing";
import { beat, tile } from "./beats";
import type { Scene } from "./types";

type Parts = Omit<Scene, "camera">;

const LABEL_SEQ = [2, 3, 4, 5];
const FIRST = 1;
const MORPH_BLUR = 10;
const TEXT_BLUR = 12;
const CHIP = { w: TILE.w * ROW.scale, h: TILE.h * ROW.scale };

export function pillWidth(labelW: number): number {
  return PILL.pad * 2 + CHIP.w + PILL.gap + labelW + PILL.caret;
}

export function pillScene(t: number, labelWidths: readonly number[]): Parts {
  const widthOf = (i: number) => pillWidth(labelWidths[i] ?? 160);
  const closed = CHIP.w + PILL.pad * 2;

  // Label beats, layered: pill color first, band a beat later, text roll after that.
  const pc = beat(t, T.labels, LABEL_SEQ, FIRST, DUR.swap, outExpo);
  const bc = beat(t, T.labels, LABEL_SEQ, FIRST, 0.4, outExpo, 0.05);
  const roll = pc.k < 0 ? tween(t, T.pill + 0.25, DUR.roll, inOutCubic) : tween(t, T.labels[pc.k] + 0.08, DUR.roll, inOutCubic);
  const prevLabel = pc.k < 0 ? null : pc.under;

  const open = tween(t, T.pill, 0.5, inOutQuint);
  const out = tween(t, T.outro, 0.35, inOutCubic);
  const shrink = tween(t, T.outro + 0.15, 0.45, inOutQuint);
  const target = prevLabel === null ? widthOf(pc.color) : lerp(widthOf(prevLabel), widthOf(pc.color), roll);
  const pw = lerp(lerp(closed, target, open), CHIP.w, shrink);
  const ph = lerp(CHIP.h + PILL.pad * 2, CHIP.h, shrink);

  const pill =
    shrink < 1
      ? {
          x: CX,
          y: CY,
          w: pw,
          h: ph,
          color: pc.color,
          under: pc.under,
          rise: pc.k < 0 ? open : pc.rise,
          label: pc.color,
          prevLabel,
          roll,
          out,
          // Blur humps bridge the shape change, like a soft-body morph.
          blur: MORPH_BLUR * (Math.sin(Math.PI * open) + Math.sin(Math.PI * shrink)),
          textBlur: TEXT_BLUR * (pc.k < 0 ? 1 - roll : 0) + TEXT_BLUR * out,
        }
      : null;

  const band = {
    color: bc.color,
    under: bc.k < 0 ? null : bc.under,
    rise: bc.k < 0 ? tween(t, T.pill + 0.1, 0.4, outExpo) : bc.rise,
    exit: tween(t, T.outro + 0.25, 0.45, inOutCubic),
  };

  // The chip turns to ink as the pill opens and back to the base color after it closes.
  const grow = tween(t, T.grow, DUR.grow, inOutCubic);
  const scale = lerp(ROW.scale, 1, grow);
  // The chip sits at the pill's left padding; as the pill closes around it, it ends up centered.
  const chipX = CX - pw / 2 + Math.min(PILL.pad, (pw - CHIP.w) / 2) + CHIP.w / 2;
  const chip = tile(chipX, CY, TILE.w * scale, TILE.h * scale, scale, INK, 0);
  const back = tween(t, T.outro + 0.7, DUR.swap, outExpo);
  if (t >= T.outro + 0.7) {
    chip.color = 0;
    chip.under = INK;
    chip.rise = back;
  } else {
    chip.under = 0;
    chip.rise = tween(t, T.pill + 0.05, DUR.swap, outExpo);
  }

  return { guides: null, band: band.exit < 1 ? band : null, pill, tiles: [chip] };
}
