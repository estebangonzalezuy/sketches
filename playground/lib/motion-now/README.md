# lib/motion-now

Shared by the Motion, Now prototypes (`motion-now`, `motion-now-edition`): one data file,
one brand. Swap `survey.json` and both pages update.

- `survey.json`, `types.ts`, `survey.ts` (validation, shares), `data.ts` (parsed survey).
- Pure logic, tested in `survey.test.ts`:
  - `pixel-charts.ts`: the charts, on a grid of cells. `ridges` (one answer: layers stacked
    from the bottom, wavy, area by share), `bars` (ranges and scales: stepped columns,
    height by share), `wave` (several answers: bursts mirrored around an ink line), `runs`.
  - `bloom.ts`: the pixel flower illustration. Stacked scallops, inner scallop, ring with
    ticks and squares, seven circles, ink outlines; every band cut into sectors by the
    answer shares.
  - `units.ts` (sunflower crowd, sector tones, rng), `poster-layout.ts`, `flower-geometry.ts`.
- `brand.css`: fonts (Archivo Narrow and Lora only), palette pairs, answer tones
  (`--mn-t0…6`), answer colours per section (never the section's field colour), bloom palettes per pair
  (`--mn-bl0…3`, `--mn-bla`; never the pair's own field colour), blueprint grid (8 %), type.
- `ui/`: `PixelChart` (+ `PixelSheet`: grid on the section colour, columns grow, focus by
  pointer), `Bloom` (+ `use-tilt`), `Legend` (focusable rows),
  poster, line flower, print marks, count-up and in-view hooks.
