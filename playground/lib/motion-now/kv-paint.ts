import type { Block } from "./poster-layout";
import { motif, type MotifKind, type Shape } from "./kv-motif";

/** Colours for one painting, read from the section's CSS variables. */
/** `flower`: the motif is always drawn in this black ink, whatever the section. */
export type Inks = { bg: string; line: string; fg: string; flower: string; accent: string; tones: string[] };
export type Scene = { size: number; modules: number; blocks: Block[]; tones: (number | null)[]; kind: MotifKind; cx: number; cy: number; R: number; rot: number };
/** What is finished so far: construction lines (0–1) and which blocks are filled. */
export type State = { lines: number; blocks: boolean[] };

function path(ctx: CanvasRenderingContext2D, s: Shape) {
  ctx.beginPath();
  if (s.k === "circle") ctx.arc(s.x, s.y, Math.max(0, s.r), 0, Math.PI * 2);
  else if (s.k === "ellipse") ctx.ellipse(s.x, s.y, Math.max(0, s.rx), Math.max(0, s.ry), s.a, 0, Math.PI * 2);
  else {
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.a);
    ctx.rect(-s.w / 2, -s.h / 2, s.w, s.h);
    ctx.restore();
  }
}

/** Paints the finished pixel parts of the scene on a tiny canvas: construction lines and colour blocks. */
export function paint(ctx: CanvasRenderingContext2D, sc: Scene, inks: Inks, st: State) {
  const { size: S, modules: M } = sc;
  const u = S / M;
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = inks.bg;
  ctx.fillRect(0, 0, S, S);
  ctx.fillStyle = inks.line;
  for (let i = 1; i < M; i++) {
    const g = Math.max(0, Math.min(1, st.lines * 1.4 - (i / M) * 0.4));
    const at = Math.round(i * u);
    ctx.fillRect(at, 0, 1, Math.round(S * g));
    ctx.fillRect(0, at, Math.round(S * g), 1);
  }
  sc.blocks.forEach((b, i) => {
    const t = sc.tones[i];
    if (t === null || t === undefined || !st.blocks[i]) return;
    ctx.fillStyle = inks.tones[t % inks.tones.length];
    ctx.fillRect(Math.round(b.x * u), Math.round(b.y * u), Math.round(b.w * u), Math.round(b.h * u));
  });
  ctx.fillStyle = inks.fg;
  for (let i = 2; i < M - 1; i += 2) {
    if (st.lines < i / M) continue;
    const c = Math.round(i * u);
    const m = Math.round(u / 2);
    for (const [x, y] of [[c, m], [c, S - m - 1], [m, c], [S - m - 1, c]]) {
      ctx.fillRect(x - 1, y, 3, 1);
      ctx.fillRect(x, y - 1, 1, 3);
    }
  }
}

/**
 * The finished motif, crisp (never pixelated), on its own canvas at device resolution:
 * each shape erases what is behind it on the layer, then gets its outline (see-through
 * interiors), and the layer is composited over the pixel picture. `z` = device px per unit, `hair` = outline width in device px. Black, fine lines.
 */
export function paintMotif(ctx: CanvasRenderingContext2D, layer: CanvasRenderingContext2D, sc: Scene, inks: Inks, spin: number, z: number, hair: number) {
  const W = ctx.canvas.width;
  ctx.clearRect(0, 0, W, W);
  layer.setTransform(1, 0, 0, 1, 0, 0);
  layer.clearRect(0, 0, W, W);
  layer.setTransform(z, 0, 0, z, 0, 0);
  layer.lineWidth = hair / z; // a fine outline in device px, whatever the size
  layer.strokeStyle = inks.flower;
  for (const s of motifShapes(sc, spin)) {
    path(layer, s);
    layer.globalCompositeOperation = "destination-out";
    layer.fillStyle = "#000";
    layer.fill();
    layer.globalCompositeOperation = "source-over";
    if (s.fill !== "cut") {
      layer.fillStyle = s.fill === "accent" ? inks.flower : inks.bg;
      layer.fill();
    }
    layer.stroke();
  }
  ctx.drawImage(layer.canvas, 0, 0);
}

/** The finished motif's shapes (at loop angle `spin`). */
export function motifShapes(sc: Scene, spin = 0): Shape[] {
  return motif(sc.kind, sc.cx, sc.cy, sc.R, 1, spin, sc.rot);
}

/** Snaps every pixel to the nearest palette colour: crisp pixels, no anti-aliased fringe. */
export function snap(ctx: CanvasRenderingContext2D, size: number, palette: [number, number, number][]) {
  const img = ctx.getImageData(0, 0, size, size);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    let best = 0;
    let bd = Infinity;
    for (let j = 0; j < palette.length; j++) {
      const c = palette[j];
      const dist = (d[i] - c[0]) ** 2 + (d[i + 1] - c[1]) ** 2 + (d[i + 2] - c[2]) ** 2;
      if (dist < bd) {
        bd = dist;
        best = j;
      }
    }
    d[i] = palette[best][0];
    d[i + 1] = palette[best][1];
    d[i + 2] = palette[best][2];
    d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
}
