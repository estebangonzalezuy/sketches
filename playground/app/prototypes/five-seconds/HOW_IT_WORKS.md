# Five Seconds

## What It Does

Three 5-second loops in three different looks (a rosette of rings, an instrument panel,
barrel-warped stripes), all driven by the same motion rules learned from Beat Mark's reference
clips. Each loop's last frame matches its first.

## The shared motion system

| Rule | Where |
| --- | --- |
| A fixed pulse per piece | rosette 0.30 s, panel 0.50 s, stripes 0.42 s |
| Hard holds between beats | `steps()` lands each move and holds until the next beat |
| Wipes and cuts, never fades | angular sweeps (rosette), wipe-up boxes (panel), drop/rise and cover (stripes) |
| Four curves | `outExpo` cuts, `outQuart` steps, `inOutCubic` scales/rolls, `inOutQuint` travels |
| Staggers of 25–60 ms | rings, bars, blinds, digits, stripes |
| Accelerando before the peak | rosette build, panel beats tighten, stripes jump three at once |
| A camera with a long settle | rosette zoom, stripes barrel warp (with a second kick at the climax) |
| Two frame rates | panel's pixel corners boil at 12 fps over a 60 fps piece |

## Beat sheets

**Rosette** (0.30 s): build center-out by clockwise sweeps (gaps 0.30 → 0.24 → 0.19 → 0.15),
rings turn one segment per beat, inner ring on the off-beat, diamond on beats 2 and 4; colors
sweep outside-in at 2.5 s; collapse outside-first at 3.85 s while the center hole irises open
to fill the frame.

**Panel** (0.50 s): rules draw and labels roll in, modules wipe up (0–1 s); then call and
response, one module per beat (disc 1.0, bars 1.5, blinds 2.0), tightening (2.4, 2.75, 3.05),
all together at 3.3 with MODE 01 → 02; hold; modules wipe out downwards from 4.3 s.

**Stripes** (0.42 s): stripes drop in on top and rise below as the barrel settles; the halves
step one stripe per beat in opposite directions; at 2.7 s a three-stripe jump with motion
smear and a barrel kick; the bottom half covers the top at 3.6 s; everything squeezes into
the center at 4.25 s.

## Architecture

```
time (rAF × speed, wraps at 5 s) → quantize(t, fps)
  └─ PIECE_DRAW[piece].draw(ctx, t, palette)          pieces.ts
       ├─ rosette(t) → drawRosette                    rosette.ts / rosette-draw.ts
       ├─ panel(t)   → drawPanel                      panel.ts   / panel-draw.ts
       └─ stripes(t) → drawStripes                    stripes.ts / stripes-draw.ts
```

State functions are pure (same t, same state) and tested; draw files only paint.

## Frontend

- Canvas, 1000×1000 virtual units scaled to the element (device-pixel ratio capped at 2).
- Controls: piece, speed, frame rate, eight palette colors (user data). Switching piece restarts
  it. Play/Pause and Restart sit under the canvas.
- The panel paints on the theme's background and text tokens, resolved on a 1×1 canvas, so it
  follows light and dark. The other two are full-bleed in their own colors.
- The stripes' motion smear averages six offset copies (running-average alpha), only while
  the stripes move faster than two pixels a frame.
- `prefers-reduced-motion`: a still frame of the chosen piece, no loop.
- Single column; the canvas is square at full column width.

## Key Dependencies

`components/controls`, `components/ui/button`, `next-themes`, `lucide-react`.

## Component Tree

```
FiveSeconds (five-seconds.tsx)       controls, play state
└─ ControlsLayout
   ├─ FiveSecondsCanvas              rAF loop, resize, theme colors
   └─ Play/Pause, Restart buttons
```

## Error Handling

No network. An unknown piece falls back to the rosette; missing tokens fall back to the
browser's Canvas/CanvasText colors.

## File Structure

```
five-seconds/
├── page.tsx, metadata.json, HOW_IT_WORKS.md
├── five-seconds.tsx, five-seconds-canvas.tsx, use-reduced-motion.ts
├── data.ts, types.ts, canvas-colors.ts, pieces.ts
├── easing.ts (+ test)
├── rosette.ts, rosette-draw.ts
├── panel.ts, panel-draw.ts
├── stripes.ts, stripes-draw.ts
└── pieces.test.ts
```
