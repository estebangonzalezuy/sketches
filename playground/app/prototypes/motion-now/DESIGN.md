# Motion, Now — structure and visual system

## Structure options

Every option uses one idea: **each dot is a participant**. The same dots start as a
mixed crowd and rearrange into each chart.

**A. The Edition (built).** Cover → Contents → 01 Who we are → 02 How we work → 03 Money →
04 Tools & AI → 05 What comes next → * Not counted yet.
A long scroll in full-bleed colour chapters with a sticky chapter index (left rail on desktop,
a bar of numbered lines on phones), like a Shopify Edition. The cover poster fills in from
its wireframe. The contents are a band of chapter posters. In each chapter a brand shape opens,
and the cards of a bento grid each turn their answers into dots. The footnote is still a
wireframe.

**B. One field, many readings (scrollytelling).** Cover → a single sticky field of 1,240
dots → questions scroll past and the field rearranges for each one → * .
This is the purest version of the concept, because the same dots are visibly the same
people throughout. It is heavier to build and harder to skim or share one chart from.

**C. Contact sheet (index first).** Cover → a grid of every question as a tile (the moodboard
name tiles) → tap a tile to open its sheet with the full chart → * .
You can read it in any order and every tile is a shareable post. It has less story
from start to end.

A was built because it reads in order, every chart can be shared on its own, and B's
rearranging motion lives on inside each chart.

## Brand graphics (from the Motion, Now posters and motion pieces)

- **Poster**: cream paper sheet, "+" marks in the margin, slug labels (`SECTION 00 · REF. MN`),
  blocks cut on the module grid in two colours (some with table hairlines), the title
  in black with its last line set a step right, "the Motion Social Club" in outline type,
  the asterisk bottom-right. The cover is the big poster (landscape ≥ lg, portrait
  below) and the contents are a drifting band of tilted chapter posters.
- **Flower**: two scalloped rings, a circle with 12 radial ticks and small squares, and a
  cluster of seven paper circles.
- **Bloom**: the flower as a layered pixel picture (see below).
- Flower hairlines are 1 px (`vector-effect: non-scaling-stroke`), the same weight as the blueprint grid.
- **Motion = a document being made**: the wireframe draws first, then blocks fill from
  the bottom-left, then the flower draws on top. The footnote stays a wireframe:
  everyone not counted yet.

## Grid

- A blueprint module of 24 px (phones) or 32 px (≥ lg), drawn as hairlines in the pair's
  type colour at 8 %.
- 12 columns on desktop, 1 on phones. Bento rhythm of 7/5, 5/7. A lone last card spans 12.
- Print marks: crop marks at sheet corners, a registration mark, slug lines in tracked capitals
  (`MN—02 · How we work · 4 questions · Sheet 02 / 05`), and dimension lines with labels.

## Type

| Role | Face | Size | Leading |
| --- | --- | --- | --- |
| Cover title | Archivo Narrow 700 | clamp(4.5rem, 26vw, 17rem) | 0.8 |
| Chapter number/title | Archivo Narrow 700 | clamp(3.5rem, 11vw, 10rem) | 0.82 |
| Numbers | Archivo Narrow 700, tabular | clamp(3.5rem, 8vw, 6.5rem) | 0.85 |
| Question | Archivo Narrow 700 | clamp(1.5rem, 2.6vw, 2.25rem) | 1.0 |
| Body / labels of answers | Lora 400 | 17 px | 1.35 |
| Technical labels | Archivo Narrow 600, uppercase, tracked | 12 px | 1.25 |

## Palette (from the moodboard)

Pairs: a field colour, a type colour and an accent. Blue and green never meet, so there are
no green pairs.

| Pair | Field | Type | Accent | Used for |
| --- | --- | --- | --- | --- |
| cream | #F3EDDB | #0C0C0C | #4B4BF0 | Cover, cards, footnote |
| lilac | #D6A6DD | #3D3DE6 | #3D3DE6 | 01 Who we are |
| orange | #FF6B2C | #0C0C0C | #0C0C0C | 02 How we work |
| yellow | #FFF01F | #2E3192 | #2E3192 | 03 Money |
| maroon | #7B1F24 | #FFFFFF | #5B5BF6 | 04 Tools & AI |
| salmon | #F58F73 | #4A1216 | #7B1F24 | 05 What comes next |

Answer tones (option 1…7): #4B4BF0, #FF6B2C, #CC84FC, #7B1F24, #F58F73, #0C0C0C, #FFF01F.

## Charts: pixel sheets

Every chart sits straight on its section's colour: no frame, no paper card. A faint grid of
cells (36 × 26, hairlines in the section's type colour at 14 %) and the answers painted as
cells. Each section has its own seven answer colours that never include its field colour
(cream: #4B4BF0, #FF6B2C, #CC84FC, #7B1F24, #F58F73, #0C0C0C, #FFF01F; the others in
`brand.css`). Cards are separated by a hairline rule in the type colour.

- **Ridges** (one answer allowed): layers stacked from the bottom in option order, each with
  a wavy thickness; its area on the sheet is its share. Key underneath.
- **Bars** (ordered ranges, 1–5 scales): one band of columns per answer, height by share,
  tops broken into steps. Labels under the bars.
- **Wave** (several answers): answers side by side, each a burst mirrored around an ink line,
  height by share, spiky. Key underneath.
- Charts grow column by column when they scroll in (from the bottom, or from the centre
  line for the wave), eased with `--ease-out-smooth`.
- Pointing at a cell or a key row (or tapping it) focuses that answer; the rest fade back.

## Illustrations: blooms

The flower as a pixel picture: three stacked scallops offset like misregistered prints, an
inner scallop, a ring with thin ticks and small outlined squares, and the seven-circle
cluster, with ink outlines. Every band is cut into sectors sized by a question's answers,
each band turned a little further, so the patchwork is data. Each pair has its own four
bloom colours plus an accent, never its own field colour. Blooms open from the centre
with a slow eased turn into place, and lean toward the pointer (a short lean on tap).

## Index

Line markers, never squares.
