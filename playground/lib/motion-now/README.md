# lib/motion-now

Shared by the Motion, Now prototypes (`motion-now`, `motion-now-edition`): one data file,
one brand. Swap `survey.json` and both pages update.

- `survey.json`, `types.ts`, `survey.ts` (validation, shares), `data.ts` (parsed survey).
- Pure logic, tested in `survey.test.ts`:
  - `pixel-charts.ts`: the charts, on a grid of cells. `ridges` (one answer: layers stacked
    from the bottom, wavy, area by share), `bars` (ranges and scales: stepped columns,
    height by share), `wave` (several answers: bursts mirrored around an ink line), `runs`.
  - `kv-motif.ts` (flower and disc spiral shapes), `kv-outline.ts` (outlines with bezier
    anchors, build timeline), `kv-scene.ts` (blocks sized by answer shares + motif place).
  - Canvas helpers: `kv-construct.ts` (dashed box, size label, typed note, outline with
    anchors/handles/pen) and `kv-paint.ts` (finished picture, palette snap to pixels).
  - `units.ts` (sunflower crowd, sector tones, rng), `poster-layout.ts`, `flower-geometry.ts`.
- `brand.css`: fonts (Archivo Narrow and Lora only), palette pairs, answer tones
  (`--mn-t0…6`), answer colours per section (never the section's field colour), a motif accent per pair
  (`--mn-bla`), blueprint grid (8 %), type (letter spacing −0.05em everywhere).
- `ui/`: `PixelChart` (+ `PixelSheet`: grid on the section colour, columns grow, focus by
  pointer), `KvPixel` (construct illustration, + `use-tilt`, `read-inks`), `Legend` (focusable rows),
  poster, line flower, print marks, count-up and in-view hooks.
