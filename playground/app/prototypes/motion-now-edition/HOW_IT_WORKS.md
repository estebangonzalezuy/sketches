# Motion, Now — Edition

## What It Does

The Motion, Now report laid out like a Shopify Editions page: a hero "crowd" (one dot per
ten respondents, inside the brand flower) that you recolour by any of four questions, a
contents rail, colour-paired chapter openers with a pixel flower cut by the answers, and
finding cards with pixel charts drawn straight on the section colour.

## Architecture

```
lib/motion-now/survey.json ──► lib/motion-now/data.ts (parse, validate)
        │
        ▼
edition.tsx ─┬─ hero.tsx ── crowd-flower.tsx  (sunflower + sectorTones from lib units.ts)
             ├─ edition-nav.tsx               (useActiveSection; rail ≥ lg, drawer < lg)
             ├─ chapter-block.tsx ─┬─ chapter-panel.tsx (pair colours, KvPixel construct illustration)
             │                     └─ finding-card.tsx ── PixelChart (ridges | bars | wave)
             └─ outro.tsx                     (asterisk, CTA, method, KvPixel)
```

Swapping in the real data means replacing `lib/motion-now/survey.json`; both Motion, Now
prototypes read it.

## Frontend

- **Hero**: `useState` index into `HERO_IDS` (`data.ts`). Chips are `aria-pressed` buttons,
  44px tall. Each dot's colour is the answer of its angular sector, so the crowd reads as
  petals by answer; recolouring sweeps around the flower (fill transition delayed by
  `sweep`). Dots grow in once, when the hero scrolls into view.
- **Nav**: ≥ lg a sticky "In this edition" rail with chapter numbers, titles and question
  counts; the active chapter draws a hairline under its row. < lg a sticky bar showing the
  current chapter; tapping it opens the list in a bottom drawer.
- **Chapters**: each opener uses the chapter's palette pair (lilac, orange, yellow, maroon,
  salmon; blue and green never meet). Cards sit on the chapter colour, split by hairline rules; 2 columns
  from md.
- **Cards**: the lead answer and the question's pixel chart (no frame, the section's own answer colours): ridges (one answer),
  stepped bars with labels (ranges, scales) or a mirrored wave (several answers), with a key.
- **Responsive**: single column at 375px, no horizontal scroll (`overflow-x-clip` on root).
- **Interaction**: pointing at a dot, chart cell or key row (or tapping it) focuses that
  answer and fades the rest (local `focus` state in Hero and PixelChart). Illustrations lean toward
  the pointer.
- **Motion**: CSS transitions eased with `--ease-out-smooth`: chart columns grow in a
  stagger, illustrations build like kv-posters' Construct, then pixelate, crowd dots grow and recolour in a sweep.
  Reduced motion is neutralised globally; the tilt checks it itself.
- **Theme**: the report is printed matter: its pairs are fixed brand colours in both themes;
  only the nav and page chrome follow the playground theme.

## Key Dependencies

`lib/motion-now` (data, geometry, brand.css, PixelChart, KvPixel), `components/ui/drawer`.

## Component Tree

```
Edition
├─ Hero → CrowdFlower, Legend, CountUp, CropMarks
├─ EditionNav → Links (rail) | Drawer → Links
├─ ChapterBlock × 5 → ChapterPanel → KvPixel; FindingCard × n → PixelChart
└─ Outro → KvPixel
```

## Error Handling

`survey.json` is validated at import by `parseSurvey`; a bad file fails the build with a
readable message. No network calls.

## File Structure

```
app/prototypes/motion-now-edition/
├─ page.tsx, metadata.json, HOW_IT_WORKS.md
├─ data.ts            hero question ids, chip labels, dot value
├─ edition.tsx        root
├─ hero.tsx, crowd-flower.tsx
├─ edition-nav.tsx
├─ chapter-block.tsx, chapter-panel.tsx
├─ finding-card.tsx
└─ outro.tsx
```
