# Motion, Now (ALT)

Titled "Motion, Now" (the folder keeps `-alt`). Below lg (phones, tablets) the boil and
ink filters are off (brand.css): type, charts and the cover are drawn clean, with no warp or shake. `favicon.svg` (the flower, sun on blue) is the
tab icon on every route that shows it, inlined as a data URI so it also works through rewrites
(themotionsocial.club/motionnow).

A copy of `motion-now` to try micro-interactions; the original stays as it is. Shared code
(`lib/motion-now`) is the same; only this folder differs.

## Where it lives

Public: served without login at `/p/motion-now-alt` and the short link `/motionnow`
(`lib/short-links.ts`, `app/[alias]/page.tsx`), which has no prototype bar; the chapter
rail sticks at `--mn-bar-h` (the bar's height, or 0 without it). themotionsocial.club/motionnow shows it too: the club site
(repo `tmsc`) rewrites `/motionnow`, `/playground-static/*` (the playground's asset prefix)
and `/shared/fonts/mb/*` to the playground, so the address stays on the club's domain.

## Tabs: Report and Takeaways

Takeaways is reached only by link for now (`/mntakeaways`, `#takeaways`): the report shows no
tab strip. On the takeaways a strip at the top switches back to the report and to **Takeaways**, a findings report, in
English or Spanish (EN / ES at the right of the strip, only on the takeaways). The view comes
from the URL hash (`use-tab.ts`, `useSyncExternalStore` on `hashchange`; the server renders
the report): `#takeaways` is English, `#takeaways-es` Spanish, so `/motionnow#takeaways-es`
links straight to it and the browser's back button moves between views. `/mntakeaways` (a
short link with `#takeaways`, `lib/initial-hash.tsx`) opens on the takeaways with no hash, on
the server too; themotionsocial.club/mntakeaways rewrites to it.

- `takeaways-data.ts`: the shape of the copy (`TakeawaysCopy`) and the report links.
  `takeaways-es.ts` holds the copy as written for the talk; `takeaways-en.ts` its translation.
  Both have 7 findings (title, key figure, detail, colour pair), the comparison with State of
  Motion '26, the pattern across reports (each report linked with who it surveyed and
  what it found: Major Players, GoodList, YunoJuno; figures read from their own reports), what is Motion, Now's own, the reading ("The near
  future", 7 points) and the limit.
- `takeaways.tsx`: header, `FindingCard` ×7 (figure counts up with the ALT highlight),
  `Comparison`, pattern, `Reading` and the limit line. Its small text (`mn-body`, `mn-label`)
  is a step heavier (500 / 700, `.mn-takeaways` in `alt.css`) so it holds up under the boil filter, and its titles (`mn-display-l`) are 75% of the report's size
  with the same section padding.
- A text block with the ink filter (`mn-headline`, `mn-display-*`) never carries its own pair
  background: the filter would wash the field out too. The pair goes on a wrapper.

## Micro-interactions (ALT only)

All in `alt.css`, stepped on the 12 fps clock. On touch, a tap on a card or a chapter title
switches its hover look on for 1.5 s, then off again (`use-tap-toggle.ts`, `[data-on]`).

- **Specks** (`specks.tsx`): 2 loose selection squares per card and 3 per chapter, placed
  from a hash of the id (same on server and client), each blinking on for a few frames on
  its own beat (`mn-blink`, step-end).
- **Number**: a block of a random answer tone (never black; a new one each hover or tap,
  `highlight.ts`) wipes in behind it from the left
  (`::before`, `scaleX`, `--mn-f300`) and the four handles open out 4 px.
- **Titles and question headlines** (`hover-words.tsx`): black at rest. On hover a colour
  runs through the words (three answer colours in turn), each word starting a frame after
  the last, holding it 2 frames and going back to black (`mn-word-*` keyframes, step-end).
  The ink boil on titles runs at 500 ms here (2 frames a swap) instead of 750 ms.
- **Cover flower**: a click or tap on it turns it 30° (eased in and out, 700 ms); every
  press adds another 30° (`Poster spin`). Cells under it still paint.
- **Colophon line** ("the Motion Social Club"): bold, with a finer pixel ink (`mn-ink-xs`).
- **Chapter and footnote flowers**: a click or tap turns the motif a further 30°, eased in
  and out over 700 ms in 12 fps steps (`KvPixel turn`).
- **Illustrations**: no tilt. Pointing at (or tapping) a module cell of the chapter and
  footnote illustrations paints, repaints or clears it, like the cover (`KvPixel cells`).
- **Top answer**: inverts into a tag (type colour field, section colour type).
- **Index slug**: a square ticks in before "Q01 / 20" while the card is hovered.
- **Pointer specks** (`pixel-trail.tsx`): while the pointer moves, now and then (22% of
  12 fps frames) a 6–10 px black square turns up at a random point 22–44 px around it, never
  under it, and goes after 2–5 frames. Mouse and pen only; off under reduced motion.

## What It Does

The site for "Motion, Now", the annual report of The Motion Social Club: a global, anonymous
survey of motion designers. The cover poster draws itself from wireframe to colour, chapter
posters drift past as the contents, and every chart is a pixel grid on the section's own colour, cells
coloured by answer, growing column by column when it scrolls into view; pointing at an
answer focuses it. Each chapter's illustration builds like kv-posters' Construct.
The data is the Tally export of the real survey. Design rationale,
structure options and the visual system are in `DESIGN.md`.

## Architecture

```
Tally CSV ──npm run motion-now:survey──▶ (survey-plan.ts + tally.ts)
                                   │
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

## Updating the data (Tally export)

Download the submissions CSV from Tally and run, from `playground/`:

```bash
npm run motion-now:survey -- path/to/export.csv
```

It rewrites `lib/motion-now/survey.json` with counts only (no free text, no cities, no
personal fields leave the CSV; never commit the CSV). `lib/motion-now/survey-plan.ts` says
which export columns become which chapter, question, chart and labels:

- multi-select questions count the export's `<question> (<option>)` true/false columns;
- day rate and salary are put in the currency most respondents picked (`topCurrency` in
  `money.ts`, re-picked on every export): USD and GBP answers are converted at fixed rates
  (`EUR_PER`) by the middle of their range and re-banded; "Other" is not counted. The card
  states the currency and rates under the question (`note`);
- billed days are banded (0–5 … 21+); "How often?" counts only people who use AI;
- `respondents` is the row count, `cities` the distinct cities named (aliases in the plan),
  `fieldwork` the months between the first and last submission.

The JSON's shape, if edited by hand:

- `meta`: `respondents`, `cities`, `fieldwork`, `launch`, `surveyUrl`, `squareValue`
  (respondents per cover square).
- `chapters[]`: `id`, `number`, `title`, `pair` (`red | sky | sun`), `questions[]`.
- `questions[]`: `id`, `text`, `chart` (`waffle | rows | columns`), `n` (who answered),
  `options[]` of `{ label, value }`, where `value` is a **count**. Add `multi: true` when
  several answers were allowed, and `scale: ["low end", "high end"]` for 1–5 scales.

Percentages are computed (largest remainder for single choice, so they add up to 100).
`parseSurvey` throws at build time on an unknown pair or chart, a duplicate id, answers that
exceed `n` on a single-choice question, or a waffle with more than 6 options. `npm test`
runs the same validation.

## Frontend

- One long page, no client state beyond animation and the cover's painted blocks. Chapters
  are full-bleed pieces.
- **Cover**: its block layout comes from a seed picked once per load in the browser
  (`ui/use-random-seed.ts`; the server renders a fixed seed, so hydration matches). Pointing
  at or tapping a cell of the module grid paints it, repaints it or clears it, instantly
  (`ui/use-cell-paint.tsx`, `repaint` in `poster-layout.ts`, `interactive` on `Poster`).
- **Contents posters** glide to their chapter (`ui/scroll-to.ts`, smooth scroll, instant under
  reduced motion) and keep the hash in the address bar.
- **Sticky index** (`chapter-nav.tsx`): on phones, a bar of 44 px chapter numbers (current one
  underlined) under the prototype bar with the current chapter name; on ≥ lg, a left rail whose line marker draws longer for the current chapter. The active section comes
  from an IntersectionObserver band in the middle of the viewport.
- **12 fps + boil**: every animation steps at 12 fps (`frames.ts`: stepped `linear()` curves
  in brand.css, frame-snapped delays, quantized rAF loops) and type, charts and art boil
  (titles with a pixel-stepped marker-ink filter whose pixel grid shifts every frame) through SVG filters (`ui/boil.tsx`, swapped by a CSS animation). See DESIGN.md.
- **Motion**: posters draw in three steps when in view: wireframe lines, then blocks fill
  from the bottom-left (`scaleY`), then the flower lines draw (`stroke-dashoffset` with
  `pathLength=1`) and its circles fill. The contents band drifts sideways (CSS marquee on
  a doubled track; hover or focus pauses it). Rosettes open petal by petal and turn slowly.
  Charts and numbers start when 25 % of the card is visible (`use-in-view.ts`): chart
  columns scale up with staggered, eased transitions; illustrations build like kv-posters' Construct (dashed box + size, typed question, outline
  with anchors and handles, then the element snaps in: blocks as pixels, the flower crisp, black and fine-lined; stepped at 12 fps with a quintic ease-out) and then lean toward the pointer (`use-tilt.ts`, off under reduced motion). Numbers count up with rAF. Under
  `prefers-reduced-motion` numbers show their final value and the global CSS rule turns off
  transitions and the marquee/spin animations, so everything appears in its final state.
- **Responsive**: one column on phones, 12-column bento from lg. No horizontal scroll (the
  root clips the crop marks that sit outside sheets).
- **Theme**: the brand pieces keep their colours in both themes. The nav rail takes the
  colour pair of the section in view.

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
| `cover.tsx` | Cover poster (blocks coloured by q01, main role) and headline numbers |
| `poster-strip.tsx` | Contents: drifting band of chapter posters |
| `chapter-nav.tsx` | Sticky index (line markers) |
| `chapter-section.tsx`, `question-card.tsx` | Chapter and its cards |
| `footnote.tsx` | The asterisk, method and colophon |
| `alt.css` | ALT micro-interactions |
| `favicon.svg` | Tab icon (`prototypeMetadata(meta, slug)`, `/p/<slug>`, short links) |
| `report-tabs.tsx`, `use-tab.ts` | The Report / Takeaways tabs and EN / ES, from the URL hash |
| `takeaways.tsx`, `finding-card.tsx`, `comparison.tsx`, `reading.tsx` | The Takeaways tab |
| `takeaways-data.ts`, `takeaways-es.ts`, `takeaways-en.ts` | Its copy: shape, Spanish, English |
| `specks.tsx`, `hover-words.tsx`, `pixel-trail.tsx`, `use-tap-toggle.ts`, `highlight.ts` | ALT: blinking specks, word-by-word colour run, pointer specks, tap pulse for hover |
| `../motion-now/DESIGN.md` | Structure options and visual system (shared with the original) |

Shared code lives in `lib/motion-now/` (see its README):

| File | What |
| --- | --- |
| `survey.json`, `types.ts`, `survey.ts`, `data.ts` | Survey counts, validation, percentages |
| `frames.ts` | Pure: the 12 fps clock, stepped CSS easing curves |
| `tally.ts`, `survey-plan.ts`, `money.ts` | Pure: CSV parsing and counting; which export columns make the report; currency conversion of the money ranges |
| `pixel-charts.ts` | Pure: ridges, bars, wave on a grid of cells |
| `kv-motif.ts`, `kv-outline.ts`, `kv-scene.ts` | Pure: motif shapes, outlines with anchors, build timeline, scene layout |
| `kv-construct.ts`, `kv-paint.ts` | Canvas: construct marks, pixel blocks with palette snap, crisp motif |
| `units.ts` | Pure: sunflower, sector tones, rng. Not `layout.ts`: Next reads that name as a route layout |
| `poster-layout.ts`, `flower-geometry.ts` | Pure geometry for posters |
| `survey.test.ts`, `tally.test.ts` | Tests for all pure files, survey.json and the Tally conversion |
| `brand.css` | Fonts, palette pairs, blueprint, type scale |
| `ui/` | PixelChart, PixelSheet, KvPixel, Legend, poster, print marks, motion helpers |
