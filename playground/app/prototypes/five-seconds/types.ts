/** Colors a piece paints with: the eight user colors plus the theme's background and text. */
export type Palette = {
  c: string[];
  background: string;
  foreground: string;
};

export type Fonts = { mono: string };

export type DrawFn = (ctx: CanvasRenderingContext2D, t: number, p: Palette, f: Fonts) => void;

export type Piece = {
  id: string;
  draw: DrawFn;
  /** Shown under prefers-reduced-motion. */
  still: number;
};
