# Motion, Now · Curves

## What It Does

A tuning bench for the Motion, Now social videos. Each of the four animations they use (charts growing, the
poster stack, the site scroll, the cover wave) has a cubic-bezier curve and a length. Drag the curve, watch the
animation play with it, and copy the `curves.json` the render scripts read.

## Architecture

```
useControls("motion-now-curves")  ──►  values (x1 y1 x2 y2 seconds × 4, localStorage)
        ▲                                 │
        │ set() on drag                   ▼
CurveEditor (SVG handles) ◄──────  settingOf(values, anim) ──► Preview (rAF loop via useLoop)
                                          │
                                          ▼
                              curvesFile() ──► JSON (copy button + <pre>)
```

## Frontend

- **State**: all curve points and lengths are control-panel numbers (`data.ts`), so the panel, persistence,
  Reset and Randomize work as everywhere. Dragging a handle writes the four point values.
- **Curve editor**: the unit box plus room above and below so `y` can overshoot (−0.5…1.5). Handles have a
  44 px invisible hit circle and pointer capture, so dragging works with touch.
- **Previews** draw every frame from a ref (`use-loop.ts`), so changing a curve never restarts the loop.
  - Charts: 24 columns grow from the base, 0.03 s apart, hold, then collapse.
  - Stack: a continuous queue; the top card leaves while the next lands underneath, each move starting
    0.66 × length after the previous one.
  - Scroll: a phone-shaped viewport moves section by section, holding 0.5 s at each.
  - Wave: the cover wave, one column after another rising and falling with the curve over the length.
- **Colours**: previews sit in `.mn-root` and use the report's answer tones (`--mn-t0…6` from
  `lib/motion-now/brand.css`); the rest of the UI uses the playground tokens.
- **Reduced motion**: previews draw one still frame instead of looping.
- **Responsive**: one column; on mobile the editor stacks above the preview, the panel is the bottom sheet.

## Output

```json
{ "chart": { "bezier": [0.76, 0, 0.24, 1], "seconds": 0.83 }, "stack": { … }, "scroll": { … }, "wave": { … } }
```

Saved as `curves.json` next to the render scripts, it replaces their default curve (`[0.76, 0, 0.24, 1]`).
`seconds` is a move's length (for the wave, one full rise and fall).

## Key Dependencies

`components/controls`, `components/ui/card`, `components/ui/button`, `lucide-react`,
`lib/motion-now/brand.css`, `lib/motion-now/ui/use-reduced-motion`.

## Component Tree

```
MotionCurves (controls, copy)
└── ControlsLayout
    ├── Button (copy curves.json)
    ├── CurveCard × 4
    │   ├── CurveEditor
    │   └── ChartPreview | StackPreview | ScrollPreview | WavePreview
    └── <pre> JSON
```

## Error Handling

Clipboard failures (permissions, insecure context) are ignored; the JSON stays visible below to copy by hand.
Stored values are sanitized by the controls library (clamped to each control's range).

## File Structure

```
motion-now-curves/
├── page.tsx, metadata.json, HOW_IT_WORKS.md
├── types.ts            Bezier, AnimKey, curves.json shape
├── data.ts             animations, control schema, defaults
├── bezier.ts (+test)   easing function, CSS string, JSON export
├── use-loop.ts         rAF loop through a ref, still frame under reduced motion
├── tones.ts            brand tone variables
├── curve-editor.tsx    draggable bezier graph
├── curve-card.tsx      editor + preview card
├── chart-preview.tsx, stack-preview.tsx, scroll-preview.tsx, wave-preview.tsx
└── motion-curves.tsx   root
```
