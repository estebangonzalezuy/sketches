/** One small mark per color slot, drawn in a square of side `s` at (x, y). Slot 0 has none. */
export function drawGlyph(ctx: CanvasRenderingContext2D, id: number, x: number, y: number, s: number, ink: string) {
  if (id <= 0) return;
  ctx.save();
  ctx.fillStyle = ink;
  ctx.strokeStyle = ink;
  ctx.lineWidth = s * 0.16;
  ctx.lineCap = "round";
  const cx = x + s / 2;
  const cy = y + s / 2;
  ctx.beginPath();
  switch (id) {
    case 1: // ring with a center dot
      ctx.arc(cx, cy, s * 0.4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, s * 0.15, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 2: // dots that shrink to the right: a grain ramp
      for (let r = 0; r < 3; r++)
        for (let c = 0; c < 3; c++) {
          ctx.moveTo(x + s * (0.15 + c * 0.35), y + s * (0.15 + r * 0.35));
          ctx.arc(x + s * (0.15 + c * 0.35), y + s * (0.15 + r * 0.35), s * (0.13 - c * 0.035), 0, Math.PI * 2);
        }
      ctx.fill();
      break;
    case 3: // triangle
      ctx.moveTo(cx, y + s * 0.06);
      ctx.lineTo(x + s * 0.96, y + s * 0.9);
      ctx.lineTo(x + s * 0.04, y + s * 0.9);
      ctx.closePath();
      ctx.fill();
      break;
    case 4: // frame
      ctx.roundRect(x + s * 0.1, y + s * 0.1, s * 0.8, s * 0.8, s * 0.12);
      ctx.stroke();
      break;
    case 5: // curve with a handle
      ctx.moveTo(x + s * 0.1, y + s * 0.92);
      ctx.quadraticCurveTo(x + s * 0.1, y + s * 0.1, x + s * 0.9, y + s * 0.1);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + s * 0.88, y + s * 0.12, s * 0.14, 0, Math.PI * 2);
      ctx.fill();
      break;
  }
  ctx.restore();
}
