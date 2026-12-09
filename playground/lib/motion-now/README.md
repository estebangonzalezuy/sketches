# lib/motion-now

Shared by the Motion, Now prototypes (`motion-now`, `motion-now-edition`): one data file,
one brand. Swap `survey.json` and both pages update.

- `survey.json`, `types.ts`, `survey.ts` (validation, shares), `data.ts` (parsed survey).
- Pure geometry, tested in `survey.test.ts`: `units.ts` (dot layouts, sunflower, rng),
  `poster-layout.ts` (blocks, colouring blocks by answers), `flower-geometry.ts`,
  `pixel-flower.ts`, `rosette.ts`.
- `brand.css`: fonts, palette pairs, answer tones (`--mn-t0…6`), sheet, type scale.
- `ui/`: client components: dot charts, poster, flower, pixel flower, spiral rosette, print
  marks, count-up and in-view hooks.
