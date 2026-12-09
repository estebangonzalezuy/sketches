# Motion, Now — Edition

## What It Does

The Motion, Now report laid out like a Shopify Editions page: a hero "crowd" (one dot per
ten respondents, inside the brand flower) that you recolour by any of four questions, a
contents rail, colour-paired chapter openers with posters, and finding cards that open into
full charts.

## Architecture

```
lib/motion-now/survey.json ──► lib/motion-now/data.ts (parse, validate)
        │
        ▼
edition.tsx ─┬─ hero.tsx ── crowd-flower.tsx  (sunflower + sectorTones from lib units.ts)
             ├─ edition-nav.tsx               (useActiveSection; rail ≥ lg, drawer < lg)
             ├─ chapter-block.tsx ─┬─ chapter-panel.tsx (pair colours, Poster coloured by answers)
             │                     └─ finding-card.tsx ── Dialog ── finding-chart.tsx
             └─ outro.tsx                     (asterisk, CTA, method)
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
  salmon; blue and green never meet). Cards are cream sheets on the blueprint grid; 2 columns
  from md.
- **Cards**: lead percentage plus a strip of 20 dots coloured by answer share. "All answers"
  opens a Dialog (portal, so it carries `mn-root mn-sheet` itself) with the waffle, columns or
  rows chart.
- **Responsive**: single column at 375px, no horizontal scroll (`overflow-x-clip` on root).
- **Motion**: CSS transitions only; reduced motion is neutralised globally.
- **Theme**: the report is printed matter: its pairs are fixed brand colours in both themes;
  only the nav and page chrome follow the playground theme.

## Key Dependencies

`lib/motion-now` (data, geometry, brand.css, chart components), `components/ui/dialog`,
`components/ui/drawer`, `lucide-react` (close icon).

## Component Tree

```
Edition
├─ Hero → CrowdFlower, Legend, CountUp, CropMarks, SlugLine
├─ EditionNav → Links (rail) | Drawer → Links
├─ ChapterBlock × 5 → ChapterPanel → Poster; FindingCard × n → Dialog → FindingChart
└─ Outro → Flower (wire)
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
├─ finding-card.tsx, finding-chart.tsx
└─ outro.tsx
```
