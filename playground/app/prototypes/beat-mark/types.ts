/** Palette slot: 0..5 are the six tile colors; INK is the dark ink color; OUTLINE is "not filled yet". */
export type ColorRef = number;

/** A rounded tile. When `rise` < 1 the new look is sliding up over the `under` look. */
export type TileState = {
  x: number; // center
  y: number;
  w: number;
  h: number;
  scale: number; // scales radius, glyph and word
  color: ColorRef;
  glyph: number;
  under: ColorRef;
  underGlyph: number;
  rise: number;
  /** 0..1 how much of the outline stroke is drawn (construction only). */
  outline: number;
  /** 0..1 left-to-right reveal of the word. */
  word: number;
};

/** A full-frame color band that wipes in from the bottom and exits through the top. */
export type BandState = { color: ColorRef; under: ColorRef | null; rise: number; exit: number };

export type PillState = {
  x: number; // center
  y: number;
  w: number;
  h: number;
  color: ColorRef;
  under: ColorRef;
  rise: number;
  label: number;
  prevLabel: number | null;
  /** 0..1 roll from prevLabel to label. */
  roll: number;
  /** 0..1 roll of the label out of the pill at the end. */
  out: number;
  /** Blur on the pill's shape, peaking mid-morph (virtual px). */
  blur: number;
  /** Blur on the label: content blurs out before the shape changes and sharpens after. */
  textBlur: number;
};

/** A whole-frame zoom and blur: the whip-in at the start and the slow settles after. */
export type CameraState = { zoom: number; blur: number };

export type GuideState = { lines: number[]; dots: number[] };

export type Scene = {
  camera: CameraState;
  guides: GuideState | null;
  band: BandState | null;
  pill: PillState | null;
  /** Back to front. */
  tiles: TileState[];
};

export type Settings = {
  speed: number;
  fps: string;
  colors: string[];
};
