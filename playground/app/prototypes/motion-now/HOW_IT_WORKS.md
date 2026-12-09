# Motion, Now

## What It Does

The site for "Motion, Now", the annual report of The Motion Social Club: a global, anonymous
survey of motion designers. The cover poster draws itself from wireframe to colour, chapter
posters drift past as the contents, and every chart is a pixel grid on the section's own colour, cells
coloured by answer, growing column by column when it scrolls into view; pointing at an
answer focuses it. Pixel flowers, cut into sectors by
the answers, are the illustrations. Design rationale,
structure options and the visual system are in `DESIGN.md`.

## Architecture

```
lib/motion-now/survey.json ──parseSurvey()──▶ lib/motion-now/data.ts
                                   │
                         motion-now.tsx (root)
     ┌──────────┬──────────────┬───┴──────────────┬───────────┐
   Cover    PosterStrip    ChapterNav      ChapterSection ×5   Footnote
     │           │         (sticky)              │                │
   Poster ─ PosterArt (blocks, flower)   KvPixel (construct)   KvPixel
                                          + QuestionCard ×n
                                                 │
                            shares() → PixelChart: ridges | bars | wave
```

## Swapping in the real data

Replace `lib/motion-now/survey.json` (shared with `motion-now-edition`), keeping its shape:

- `meta`: `respondents`, `countries`, `fieldwork`, `launch`, `surveyUrl`, `squareValue`
  (respondents per cover square).
- `chapters[]`: `id`, `number`, `title`, `pair` (`cream | lilac | maroon | orange |
  salmon | yellow`), `questions[]`.
- `questions[]`: `id`, `text`, `chart` (`waffle | rows | columns`), `n` (who answered),
  `options[]` of `{ label, value }`, where `value` is a **count**. Add `multi: true` when
  several answers were allowed, and `scale: ["low end", "high end"]` for 1–5 scales.

Percentages are computed (largest remainder for single choice, so they add up to 100).
`parseSurvey` throws at build time on an unknown pair or chart, a duplicate id, answers that
exceed `n` on a single-choice question, or a waffle with more than 6 options. `npm test`
runs the same validation.

## Frontend

- One long page, no client state beyond animation. Chapters are full-bleed pieces.
- **Sticky index** (`chapter-nav.tsx`): on phones, a bar of 44 px chapter numbers (current one
  underlined) under the prototype bar with the current chapter name; on ≥ lg, a left rail whose line marker draws longer for the current chapter. The active section comes
  from an IntersectionObserver band in the middle of the viewport.
- **Motion**: posters draw in three steps when in view: wireframe lines, then blocks fill
  from the bottom-left (`scaleY`), then the flower lines draw (`stroke-dashoffset` with
  `pathLength=1`) and its circles fill. The contents band drifts sideways (CSS marquee on
  a doubled track; hover or focus pauses it). Rosettes open petal by petal and turn slowly.
  Charts and numbers start when 25 % of the card is visible (`use-in-view.ts`): chart
  columns scale up with staggered, eased transitions; illustrations build like kv-posters' Construct (dashed box + size, typed question, outline
  with anchors and handles, then the pixel element snaps in) and then lean toward the pointer (`use-tilt.ts`, off under reduced motion). Numbers count up with rAF. Under
  `prefers-reduced-motion` numbers show their final value and the global CSS rule turns off
  transitions and the marquee/spin animations, so everything appears in its final state.
- **Responsive**: one column on phones, 12-column bento from lg. No horizontal scroll (the
  root clips the crop marks that sit outside sheets).
- **Theme**: the brand pieces keep their colours in both themes. Only the nav rail uses the
  theme tokens.

## Brand colours (exception to the token rule)

The report's palette pairs are the identity of the piece, so the hex values sit in one
place, `lib/motion-now/brand.css`, as CSS variables (`--mn-bg`, `--mn-fg`, `--mn-sq`, `--mn-rbg`,
`--mn-rfg`, `--mn-paper`, `--mn-ink`, and `--mn-a` / `--mn-b` on posters). Components read
them only through those variables.

## Key Dependencies

None added. Fonts: Archivo Narrow (display, numbers, labels) and Lora (reading text), variable woff2 in `public/shared/fonts/mb` (OFL).

## Component Tree

```
MotionNow
├─ Cover ─ Poster ─ PosterArt ─ FlowerMarks; CountUp
├─ PosterStrip ─ Poster ×6 (doubled for the loop)
├─ ChapterNav
└─ main
   ├─ ChapterSection ×5 ─ KvPixel, CropMarks
   │   └─ QuestionCard ×n ─ CountUp, Handles, PixelChart → PixelSheet, Legend
   └─ Footnote ─ KvPixel
```

## Error Handling

Bad data fails `parseSurvey` loudly at build or test time with the question id. Geometry is
rounded to 2 decimals so server and browser render the same SVG attributes (no hydration
mismatch).

## File Structure

Prototype folder:

| File | What |
| --- | --- |
| `motion-now.tsx` | Root |
| `cover.tsx` | Cover poster (blocks coloured by q03) and headline numbers |
| `poster-strip.tsx` | Contents: drifting band of chapter posters |
| `chapter-nav.tsx` | Sticky index (line markers) |
| `chapter-section.tsx`, `question-card.tsx` | Chapter and its cards |
| `footnote.tsx` | The asterisk, method and colophon |
| `DESIGN.md` | Structure options and visual system |

Shared with `motion-now-edition`, in `lib/motion-now/` (see its README):

| File | What |
| --- | --- |
| `survey.json`, `types.ts`, `survey.ts`, `data.ts` | Mock data, validation, percentages |
| `pixel-charts.ts` | Pure: ridges, bars, wave on a grid of cells |
| `kv-motif.ts`, `kv-outline.ts`, `kv-scene.ts` | Pure: motif shapes, outlines with anchors, build timeline, scene layout |
| `kv-construct.ts`, `kv-paint.ts` | Canvas: construct marks, pixel painting and palette snap |
| `units.ts` | Pure: sunflower, sector tones, rng. Not `layout.ts`: Next reads that name as a route layout |
| `poster-layout.ts`, `flower-geometry.ts` | Pure geometry for posters |
| `survey.test.ts` | Tests for all pure files and survey.json |
| `brand.css` | Fonts, palette pairs, blueprint, type scale |
| `ui/` | PixelChart, PixelSheet, KvPixel, Legend, poster, print marks, motion helpers |
