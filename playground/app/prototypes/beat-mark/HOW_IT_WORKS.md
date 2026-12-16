# Beat Mark

## What It Does

An original mark ("kit" on a rounded tile) runs through a fixed 18.6 s loop. It copies **how** two
reference clips move (frame rate, rhythm, easing, layering), not what they show.

## The references, measured with ffmpeg

Both clips were downloaded and diffed frame by frame (mean pixel change per frame, plus the
position of a tracked color) to read speed curves off the footage.

| What was measured | Reference | Used here |
| --- | --- | --- |
| Frame rate | Both 60 fps, no held frames | 60 fps by default; `Frame rate` control quantizes time to 30/24/12 |
| Variant swap | New look rises from the bottom as a whole card; peak speed in frame 0–1, 90% done by frame ~7 of 17 | `outExpo`, 0.28 s, `rise` wipe |
| Fast beat | Swaps every ~0.30 s | `T.swaps` |
| Stack build | Each step 15 frames, quart-out; gaps shrink 26 → 21 → 18 → 14 frames (accelerando) | `T.steps`, `outQuart` |
| Collapse | Scale down first, travel starts before scaling ends, peak speed mid-move, long settle | `inOutCubic` scale, `inOutQuint` travel, overlapped and staggered |
| Label beat | Every ~0.95 s; pill color wipes first, background band a few frames later, text rolls up | `T.labels`, `beat(..., delay)` |
| Morph (2nd clip) | Content blurs out, shape morphs blurred, new content sharpens in | `blur` humps on the pill, `textBlur` on the label |
| Camera (2nd clip) | Whip zoom with motion blur that resolves fast, then a long slow settle | `camera.ts`: whip at the loop start, a move in on the small pill (and back out before the grow), a push-in settle when the pill arrives |
| Holds | Hard stills between beats; cuts instead of fades | Construction guides cut when the fill lands |

## Architecture

```
time (rAF × speed, wraps at T.end)
  └─ quantize(t, fps)                     easing.ts
       └─ scene(t, labelWidths)           timeline.ts  (pure: same t → same picture)
            ├─ camera(t)                  camera.ts
            ├─ introScene  t < 4.7 s      phase-intro.ts  guides, outline, fill, swaps
            ├─ stackScene  t < 10.75 s    phase-stack.ts  stack, collapse, row, merge
            └─ pillScene                  phase-pill.ts   pill, label beats, outro, grow
                 └─ Scene { camera, guides, band, pill, tiles[] }
                      └─ drawScene        draw.ts → draw-tile.ts, draw-pill.ts, glyphs.ts
```

## Frontend

- Canvas, 1000×1000 virtual units scaled to the element (device-pixel ratio capped at 2).
- Time and settings live in refs; sliders never restart the loop. Play/Pause and Restart sit under
  the canvas.
- Controls: speed, frame rate, six tile colors (user data). Reset and Randomize come from the panel.
- Colors: background/foreground tokens are resolved to rgb on a 1×1 canvas; ink on each tile is
  whichever of the two reads on it. The band is the tile color at 24% over the background.
- Blur uses `ctx.filter` where the browser supports it; elsewhere the morphs run without blur.
- `prefers-reduced-motion`: one still frame (the finished stack), no loop.
- Responsive: single column; the canvas is square at full column width.

## Key Dependencies

`components/controls`, `components/ui/button`, `next-themes`, `lucide-react`.

## Component Tree

```
BeatMark (beat-mark.tsx)            controls, play state
└─ ControlsLayout
   ├─ BeatMarkCanvas                rAF loop, resize, theme colors
   └─ Play/Pause, Restart buttons
```

## Error Handling

No network or storage beyond the control panel's own persistence. Missing tokens fall back to
near-black/near-white; unknown color slots fall back to the foreground.

## File Structure

```
beat-mark/
├── page.tsx, metadata.json, HOW_IT_WORKS.md
├── beat-mark.tsx, beat-mark-canvas.tsx, use-reduced-motion.ts
├── data.ts          controls, layout constants, beat sheet (T, DUR)
├── types.ts
├── easing.ts        curves, tween, quantize (+ test)
├── beats.ts         beat() and tile() helpers
├── timeline.ts      scene(t) (+ test)
├── camera.ts, phase-intro.ts, phase-stack.ts, phase-pill.ts
└── canvas-colors.ts, draw.ts, draw-tile.ts, draw-pill.ts, glyphs.ts
```
