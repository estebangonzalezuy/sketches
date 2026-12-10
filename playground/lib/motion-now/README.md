# lib/motion-now

Used by the Motion, Now prototype (`motion-now`): one data file,
one brand. `survey.json` is generated from the Tally export with
`npm run motion-now:survey -- <csv>` (`tally.ts` counts, `survey-plan.ts` maps columns).

- `survey.json`, `types.ts`, `survey.ts` (validation, shares), `data.ts` (parsed survey),
  `tally.ts` + `survey-plan.ts` + `money.ts` (Tally CSV → survey.json).
- Pure logic, tested in `survey.test.ts`:
  - `pixel-charts.ts`: the charts, on a grid of cells. `ridges` (one answer: layers stacked
    from the bottom, wavy, area by share), `bars` (ranges and scales: stepped columns,
    height by share), `wave` (several answers: bursts mirrored around an ink line), `runs`.
  - `kv-motif.ts` (flower and disc spiral shapes), `kv-outline.ts` (outlines with bezier
    anchors, build timeline), `kv-scene.ts` (blocks sized by answer shares + motif place).
  - Canvas helpers: `kv-construct.ts` (dashed box, size label, typed note, outline with
    anchors/handles/pen) and `kv-paint.ts` (pixel blocks snapped to the palette, crisp motif).
  - `units.ts` (sunflower crowd, sector tones, rng), `poster-layout.ts`, `flower-geometry.ts`.
- `brand.css`: fonts (Archivo Narrow and Lora only), palette pairs, answer tones
  (`--mn-t0…6`), answer colours per section (never the section's field colour), a motif accent per pair
  (`--mn-bla`), blueprint grid (8 %), type (letter spacing −0.05em everywhere).
- `frames.ts`: the 12 fps clock (stepped `--mn-f*` curves in brand.css, kept in sync by
  `frames.test.ts`). `ui/boil.tsx`: the boil filters (marker look) used by brand.css.
- `ui/`: `PixelChart` (+ `PixelSheet`: grid on the section colour, columns grow, focus by
  pointer), `KvPixel` (construct illustration, + `use-tilt` or `cells` painting, `read-inks`), `Legend` (focusable rows),
  poster, line flower, print marks, count-up and in-view hooks.
