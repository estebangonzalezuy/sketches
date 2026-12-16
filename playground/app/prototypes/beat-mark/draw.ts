/** Paints a Scene onto a canvas in the 1000×1000 virtual space. */
import type { CanvasColors } from "./canvas-colors";
import { CX, CY, TILE, VIEW } from "./data";
import { drawBand, drawPill } from "./draw-pill";
import { drawTile, type Fonts } from "./draw-tile";
import type { GuideState, Scene } from "./types";

const filterSupported = () =>
  typeof CanvasRenderingContext2D !== "undefined" && "filter" in CanvasRenderingContext2D.prototype;

function drawGuides(ctx: CanvasRenderingContext2D, g: GuideState, c: CanvasColors) {
  const { w, h, r } = TILE;
  const l = CX - w / 2;
  const t = CY - h / 2;
  ctx.save();
  ctx.strokeStyle = c.foreground;
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 1.5;
  // Each line grows out from the center of its side to both edges of the frame.
  const lines: [number, number, boolean][] = [[t, CX, false], [t + h, CX, false], [l, CY, true], [l + w, CY, true]];
  lines.forEach(([at, mid, vertical], i) => {
    const half = (VIEW / 2) * g.lines[i];
    ctx.beginPath();
    if (vertical) {
      ctx.moveTo(at, mid - half);
      ctx.lineTo(at, mid + half);
    } else {
      ctx.moveTo(mid - half, at);
      ctx.lineTo(mid + half, at);
    }
    ctx.stroke();
  });
  // Corner circles: the radius, shown as construction.
  const corners = [[l + r, t + r], [l + w - r, t + r], [l + r, t + h - r], [l + w - r, t + h - r]];
  corners.forEach(([x, y], i) => {
    if (g.dots[i] <= 0) return;
    ctx.beginPath();
    ctx.arc(x, y, r * g.dots[i], 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.restore();
}

/** `unit` is canvas pixels per virtual unit, so blur radii stay true to the design at any size. */
export function drawScene(ctx: CanvasRenderingContext2D, scene: Scene, c: CanvasColors, f: Fonts, unit: number) {
  const canBlur = filterSupported();
  const cam = scene.camera;
  const blur = (px: number) => {
    if (!canBlur) return;
    const total = (px + cam.blur) * unit;
    ctx.filter = total > 0.2 ? `blur(${total.toFixed(2)}px)` : "none";
  };

  ctx.save();
  ctx.fillStyle = c.background;
  ctx.fillRect(0, 0, VIEW, VIEW);
  ctx.translate(CX, CY);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-CX, -CY);
  blur(0);
  if (scene.band) drawBand(ctx, scene.band, c);
  if (scene.guides) drawGuides(ctx, scene.guides, c);
  if (scene.pill) {
    drawPill(ctx, scene.pill, c, f, blur);
    blur(0);
  }
  for (const t of scene.tiles) drawTile(ctx, t, c, f);
  ctx.restore();
  if (canBlur) ctx.filter = "none";
}
