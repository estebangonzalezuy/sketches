# Motion, Now

## What It Does

The site for "Motion, Now", the annual report of The Motion Social Club: a global, anonymous
survey of motion designers. The cover poster draws itself from wireframe to colour, chapter
posters drift past as the contents, and every chart is made of squares that rearrange when it
scrolls into view. Design rationale,
structure options and the visual system are in `DESIGN.md`.

## Architecture

```
survey.json ──parseSurvey()──▶ data.ts (survey, questionCount)
                                   │
                         motion-now.tsx (root)
     ┌──────────┬──────────────┬───┴──────────────┬───────────┐
   Cover    PosterStrip    ChapterNav      ChapterSection ×5   Footnote
     │           │         (sticky)              │                │
   Poster ─ PosterArt (blocks, flower)   rosette | flower | stepped  wire Flower
                                          + QuestionCard ×n
                                                 │
                            shares() → Waffle / Columns / Rows chart
```

## Swapping in the real data

Replace `survey.json`, keeping its shape:

- `meta`: `respondents`, `countries`, `fieldwork`, `launch`, `surveyUrl`, `squareValue`
  (respondents per cover square).
- `chapters[]`: `id`, `number`, `title`, `pair` (`cream | lilac | maroon | neon | orange |
  forest | yellow`), `questions[]`.
- `questions[]`: `id`, `text`, `chart` (`waffle | rows | columns`), `n` (who answered),
  `options[]` of `{ label, value }`, where `value` is a **count**. Add `multi: true` when
  several answers were allowed, and `scale: ["low end", "high end"]` for 1–5 scales.

Percentages are computed (largest remainder for single choice, so they add up to 100).
`parseSurvey` throws at build time on an unknown pair or chart, a duplicate id, answers that
exceed `n` on a single-choice question, or a waffle with more than 6 options. `npm test`
runs the same validation.

## Frontend

- One long page, no client state beyond animation. Chapters are full-bleed pieces.
- **Sticky index** (`chapter-nav.tsx`): on phones, a bar of 44 px numbered squares under the
  prototype bar with the current chapter name; on ≥ lg, a left rail. The active section comes
  from an IntersectionObserver band in the middle of the viewport.
- **Motion**: posters draw in three steps when in view: wireframe lines, then blocks fill
  from the bottom-left (`scaleY`), then the flower lines draw (`stroke-dashoffset` with
  `pathLength=1`) and its circles fill. The contents band drifts sideways (CSS marquee on
  a doubled track; hover or focus pauses it). Rosettes open petal by petal and turn slowly.
  Charts and numbers start when 25 % of the card is visible (`use-in-view.ts`), using CSS
  transform transitions with staggered delays. Numbers count up with rAF. Under
  `prefers-reduced-motion` numbers show their final value and the global CSS rule turns off
  transitions and the marquee/spin animations, so everything appears in its final state.
- **Responsive**: one column on phones, 12-column bento from lg. No horizontal scroll (the
  root clips the crop marks that sit outside sheets).
- **Theme**: the brand pieces keep their colours in both themes. Only the nav rail uses the
  theme tokens.

## Brand colours (exception to the token rule)

The report's palette pairs are the identity of the piece, so the hex values sit in one
place, `motion-now.css`, as CSS variables (`--mn-bg`, `--mn-fg`, `--mn-sq`, `--mn-rbg`,
`--mn-rfg`, `--mn-paper`, `--mn-ink`, and `--mn-a` / `--mn-b` on posters). Components read
them only through those variables.

## Key Dependencies

None added. Fonts: Archivo Narrow (variable) and IBM Plex Mono from `public/shared/fonts/mb`.

## Component Tree

```
MotionNow
├─ Cover ─ Poster ─ PosterArt ─ FlowerMarks; CountUp
├─ PosterStrip ─ Poster ×6 (doubled for the loop)
├─ ChapterNav
└─ main
   ├─ ChapterSection ×5 ─ SlugLine, Dimension, SpiralRosette | Flower | SteppedShape, CropMarks
   │   └─ QuestionCard ×n ─ CountUp, Handles, WaffleChart | ColumnsChart | RowsChart
   └─ Footnote ─ Flower (wire)
```

## Error Handling

Bad data fails `parseSurvey` loudly at build or test time with the question id. Geometry is
rounded to 2 decimals so server and browser render the same SVG attributes (no hydration
mismatch).

## File Structure

| File | What |
| --- | --- |
| `survey.json` | Mock data, to be replaced by the real results |
| `types.ts` | Survey, question, share and cell types |
| `survey.ts` | Validation, percentages, lead answer, number format |
| `grid-layout.ts` | Pure layouts: seeded rng, waffle, column/row counts, stepped rings (not `layout.ts`: Next reads that name as a route layout) |
| `poster-layout.ts` | Pure: poster blocks cut on the module grid |
| `flower-geometry.ts`, `rosette.ts` | Pure: flower and spiral rosette geometry |
| `survey.test.ts` | Tests for all pure files and survey.json |
| `data.ts` | Slug, the parsed survey |
| `motion-now.css` | Fonts, palette pairs, blueprint, type scale |
| `motion-now.tsx` | Root |
| `cover.tsx` | Cover poster and headline numbers |
| `poster.tsx`, `poster-art.tsx` | A poster: type overlay and its drawn layer |
| `poster-strip.tsx` | Contents: drifting band of chapter posters |
| `flower.tsx`, `spiral-rosette.tsx` | Brand shapes |
| `chapter-nav.tsx` | Sticky index |
| `chapter-section.tsx`, `question-card.tsx` | Chapter and its cards |
| `waffle-chart.tsx`, `columns-chart.tsx`, `rows-chart.tsx` | Square charts |
| `stepped-shape.tsx`, `dimension.tsx`, `handles.tsx`, `print-marks.tsx` | Graphic language |
| `count-up.tsx`, `use-in-view.ts`, `use-reduced-motion.ts` | Motion helpers |
| `footnote.tsx` | The asterisk, method and colophon |
