/** Paints the panel. Modules enter by wiping up inside their own box and leave the same way, down. */
import { BLUE, GREEN, MIST, PINK, VIEW } from "./data";
import { mod } from "./easing";
import { BARS, barLevel, COUNTER, LINES, panel, type PanelState } from "./panel";
import type { Fonts, Palette } from "./types";

type Ctx = CanvasRenderingContext2D;

/** Clip to a module box and offset its contents for the wipe in (from below) and out (downwards). */
function boxed(ctx: Ctx, x: number, y: number, w: number, h: number, rise: number, out: number, draw: () => void) {
  if (rise <= 0 || out >= 1) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.translate(0, (1 - rise) * h + out * h);
  draw();
  ctx.restore();
}

/** A rolling digit: shows `value` with its fraction as the slide to the next digit. */
function rollText(ctx: Ctx, chars: (string | number)[], x: number, y: number, h: number, align: "left" | "right") {
  ctx.textAlign = align;
  const widths = chars.map((c) => (typeof c === "number" ? ctx.measureText("0").width : ctx.measureText(c).width));
  let cx = align === "left" ? x : x - widths.reduce((a, b) => a + b, 0);
  ctx.textAlign = "left";
  chars.forEach((c, i) => {
    if (typeof c === "number") {
      const base = Math.floor(c);
      const f = c - base;
      ctx.fillText(String(mod(base, 10)), cx, y - f * h);
      if (f > 0) ctx.fillText(String(mod(base + 1, 10)), cx, y + (1 - f) * h);
    } else ctx.fillText(c, cx, y);
    cx += widths[i];
  });
}

function rules(ctx: Ctx, s: PanelState, p: Palette, f: Fonts) {
  const counter = COUNTER.map((d, i) => d + s.disc.digits[i]);
  [40, 200].forEach((y, i) => {
    const w = 460 * s.rules[i] * (1 - s.out[0]);
    ctx.fillStyle = p.c[PINK];
    ctx.fillRect(520, y, w, 6);
    // Labels roll up into a band under the rule, and roll out the same way.
    ctx.save();
    ctx.beginPath();
    ctx.rect(520, y + 12, 460, 42);
    ctx.clip();
    ctx.translate(0, (1 - s.labels[i]) * 42 - s.out[0] * 42);
    ctx.fillStyle = p.foreground;
    ctx.font = `500 28px ${f.mono}`;
    ctx.textBaseline = "top";
    rollText(ctx, ["MODE 0", 1 + s.mode], 520, y + 18, 42, "left");
    rollText(ctx, ["P_", ...counter], 980, y + 18, 42, "right");
    ctx.restore();
  });
}

function disc(ctx: Ctx, s: PanelState, p: Palette) {
  boxed(ctx, 30, 30, 450, 450, s.disc.rise, s.out[1], () => {
    const cx = 255;
    const cy = 250;
    ctx.fillStyle = p.c[GREEN];
    ctx.beginPath();
    ctx.arc(cx, cy, 225, Math.PI, 0);
    ctx.lineTo(480, 480);
    ctx.lineTo(30, 480);
    ctx.closePath();
    ctx.fill();
    // Pixel corners boil at 12 fps.
    ctx.fillStyle = p.background;
    for (const x0 of [30, 438])
      for (let r = 0; r < 3; r++)
        for (let c = 0; c < 3; c++) if ((r + c + s.pixel) % 2 === 0) ctx.fillRect(x0 + c * 14, 438 + r * 14, 14, 14);
    ctx.fillStyle = p.c[PINK];
    ctx.beginPath();
    ctx.arc(cx, cy, 195, 0, Math.PI * 2);
    ctx.fill();
    const a = (s.disc.turn * Math.PI) / 2;
    ctx.strokeStyle = p.c[BLUE];
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 48, cy + Math.sin(a) * 48);
    ctx.lineTo(cx + Math.cos(a) * 195, cy + Math.sin(a) * 195);
    ctx.stroke();
    ctx.fillStyle = p.c[GREEN];
    ctx.beginPath();
    ctx.arc(cx, cy, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = p.c[MIST];
    for (let k = 0; k < 4; k++) {
      const b = a + Math.PI / 4 + (k * Math.PI) / 2;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(b) * 17, cy + Math.sin(b) * 17, 11, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function bars(ctx: Ctx, s: PanelState, p: Palette) {
  boxed(ctx, 30, 500, 450, 480, 1, s.out[2], () => {
    const w = 20;
    const gap = (450 - BARS * w) / (BARS - 1);
    const h = 480 - 18;
    for (let i = 0; i < BARS; i++) {
      // One level drives both: what green gains, pink gives up.
      const v = barLevel(i, s.bars.phase[i]);
      const g = s.bars.grow[i];
      const x = 30 + i * (w + gap);
      ctx.fillStyle = p.c[PINK];
      ctx.beginPath();
      ctx.roundRect(x, 500, w, Math.max(w, h * (1 - v) * g), w / 2);
      if (g > 0) ctx.fill();
      ctx.fillStyle = p.c[GREEN];
      const gh = Math.max(w, h * v * g);
      ctx.beginPath();
      ctx.roundRect(x, 980 - gh, w, gh, w / 2);
      if (g > 0) ctx.fill();
    }
  });
}

function blinds(ctx: Ctx, s: PanelState, p: Palette) {
  boxed(ctx, 520, 300, 460, 680, 1, s.out[3], () => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(520, 300, 460, 680);
    ctx.clip();
    ctx.translate(0, (1 - s.blinds.circle) * 680);
    ctx.fillStyle = p.c[BLUE];
    ctx.beginPath();
    ctx.arc(750, 650, 228, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = p.c[PINK];
    const step = 680 / LINES;
    for (let k = 0; k < LINES; k++) {
      const th = 6 + (step - 8) * s.blinds.thick[k];
      ctx.fillRect(520, 302 + k * step + (step - th) / 2, 460 * s.blinds.draw[k], th);
    }
  });
}

export function drawPanel(ctx: Ctx, t: number, p: Palette, f: Fonts) {
  const s = panel(t);
  ctx.fillStyle = p.background;
  ctx.fillRect(0, 0, VIEW, VIEW);
  rules(ctx, s, p, f);
  disc(ctx, s, p);
  bars(ctx, s, p);
  blinds(ctx, s, p);
}
