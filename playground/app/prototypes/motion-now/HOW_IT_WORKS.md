# Motion, Now

## What It Does

The site for "Motion, Now", the annual report of The Motion Social Club: a global, anonymous
survey of motion designers. A blueprint grid fills with squares, one per participant, and
every chart is made of squares that rearrange when it scrolls into view. Design rationale,
structure options and the visual system are in `DESIGN.md`.

## Architecture

```
survey.json ──parseSurvey()──▶ data.ts (survey, questionCount)
                                   │
                         motion-now.tsx (root)
     ┌──────────┬──────────────┬───┴──────────────┬───────────┐
   Cover     Contents     ChapterNav       ChapterSection ×5   Footnote
     │                    (sticky)               │
 CoverCanvas                          SteppedShape + QuestionCard ×n
 (canvas)                                        │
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
- **Motion**: the cover canvas fills over 2.6 s, then moves one square about every second.
  Charts and numbers start when 25 % of the card is visible (`use-in-view.ts`), using CSS
  transform transitions with staggered delays. Numbers count up with rAF. Under
  `prefers-reduced-motion` the canvas draws one still frame, numbers show their final value
  and the global CSS rule turns off the transitions.
- **Responsive**: one column on phones, 12-column bento from lg. No horizontal scroll (the
  root clips the crop marks that sit outside sheets).
- **Theme**: the brand pieces keep their colours in both themes. Only the nav rail uses the
  theme tokens.

## Brand colours (exception to the token rule)

The report's palette pairs are the identity of the piece, so the hex values sit in one
place, `motion-now.css`, as CSS variables (`--mn-bg`, `--mn-fg`, `--mn-sq`, `--mn-rbg`,
`--mn-rfg`, `--mn-mix`). Components read them only through those variables. The canvas
reads `--mn-mix` with `getComputedStyle`.

## Key Dependencies

None added. Fonts: Archivo Narrow (variable) and IBM Plex Mono from `public/shared/fonts/mb`.

## Component Tree

```
MotionNow
├─ Cover ─ CoverCanvas, CropMarks, SlugLine, CountUp
├─ Contents ─ TileType (circle | repeat | stack | diagonal | sides | glyph)
├─ ChapterNav
└─ main
   ├─ ChapterSection ×5 ─ SlugLine, Dimension, SteppedShape, CropMarks
   │   └─ QuestionCard ×n ─ CountUp, Handles, WaffleChart | ColumnsChart | RowsChart
   └─ Footnote
```

## Error Handling

Bad data fails `parseSurvey` loudly at build or test time with the question id. The cover
canvas falls back to the text colour if `--mn-mix` is missing.

## File Structure

| File | What |
| --- | --- |
| `survey.json` | Mock data, to be replaced by the real results |
| `types.ts` | Survey, question, share and cell types |
| `survey.ts` | Validation, percentages, lead answer, number format |
| `grid-layout.ts` | Pure layouts: waffle, column/row counts, cover squares, stepped rings (not `layout.ts`: Next reads that name as a route layout) |
| `survey.test.ts` | Tests for the above and for survey.json |
| `data.ts` | Slug, the parsed survey |
| `motion-now.css` | Fonts, palette pairs, blueprint, type scale |
| `motion-now.tsx` | Root |
| `cover.tsx`, `cover-canvas.tsx` | Cover and its filling grid |
| `contents.tsx`, `tile-type.tsx` | Chapter tiles and their type arrangements |
| `chapter-nav.tsx` | Sticky index |
| `chapter-section.tsx`, `question-card.tsx` | Chapter and its cards |
| `waffle-chart.tsx`, `columns-chart.tsx`, `rows-chart.tsx` | Square charts |
| `stepped-shape.tsx`, `dimension.tsx`, `handles.tsx`, `print-marks.tsx` | Graphic language |
| `count-up.tsx`, `use-in-view.ts`, `use-reduced-motion.ts` | Motion helpers |
| `footnote.tsx` | The asterisk, method and colophon |
