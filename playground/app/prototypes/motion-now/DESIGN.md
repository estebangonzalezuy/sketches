# Motion, Now — structure and visual system

## Structure options

Every option uses one idea: **each dot is a participant**. The same dots start as a
mixed crowd and rearrange into each chart.

**A. The Edition (built).** Cover → Contents → 01 Who we are → 02 How we work → 03 Money →
04 Tools & AI → 05 What comes next → * Not counted yet.
A long scroll in full-bleed colour chapters with a sticky chapter index (left rail on desktop,
a bar of numbered lines on phones) that takes the colour of the section in view, like a Shopify Edition. The cover poster fills in from
its wireframe. The contents are a band of chapter posters. In each chapter a brand shape opens,
and the cards of a bento grid each turn their answers into dots. The footnote is still a
wireframe.

**B. One field, many readings (scrollytelling).** Cover → a single sticky field of every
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

- **Poster**: a sheet in its section's field colour (never cream), "+" marks in the margin, no slug or reference labels,
  blocks cut on the module grid in two colours (some with table hairlines), the title
  in black with its last line set a step right, "the Motion Social Club" in outline type,
  the asterisk bottom-right. The cover is the big poster (landscape ≥ lg, portrait
  below) and the contents are a drifting band of tilted chapter posters.
- **Flower**: two scalloped rings, a circle with 12 radial ticks and small squares, and a
  cluster of seven paper circles.
- **Construct illustration**: blocks and the flower or spiral motif, built like the kv-posters
  Construct; blocks finish as pixels, the flower stays crisp (see below).
- The flower is always black ink (`--mn-ink`) with 1 px hairlines (`vector-effect: non-scaling-stroke`), the same weight as the blueprint grid.
- **Motion = a document being made**: the wireframe draws first, then blocks fill from
  the bottom-left, then the flower draws on top. The footnote stays a wireframe:
  everyone not counted yet.

## Grid

- A blueprint module of 24 px (phones) or 32 px (≥ lg), drawn as hairlines in the pair's
  type colour at 8 %.
- 12 columns on desktop, 1 on phones. Bento rhythm of 7/5, 5/7. A lone last card spans 12.
- Print marks: crop marks at sheet corners and a registration mark. No slug lines or
  reference codes: they read as machine-made.

## Type

| Role | Face | Size | Leading |
| --- | --- | --- | --- |
| Cover title | Archivo Narrow 700 | clamp(4.5rem, 26vw, 17rem) | 0.8 |
| Chapter number/title | Archivo Narrow 700 | clamp(3.5rem, 11vw, 10rem) | 0.82 |
| Numbers | Archivo Narrow 400, tabular | clamp(3.5rem, 8vw, 6.5rem) | 0.85 |
| Top answer (beside its number, centred on it) | Archivo Narrow 700 | clamp(1.5rem, 2.6vw, 2.125rem) | 0.95 |
| Question | Archivo Narrow 400 | clamp(1.5rem, 2.6vw, 2.25rem) | 1.0 |
| Body / labels of answers | Lora 400 | 17 px | 1.35 |
| Technical labels | Archivo Narrow 600, uppercase | 12 px | 1.25 |

## Palette (from the moodboard)

Pairs: three field colours, always black type (from the "What the tech!" marker reference).

| Pair | Field | Type | Accent | Used for |
| --- | --- | --- | --- | --- |
| red | #EF5B32 | #0C0C0C | #0C0C0C | 01 Who we are, 04 Tools & AI |
| sky | #BFE6F2 | #0C0C0C | #4B4BF0 | Contents band, 02 How we work, 05 What comes next |
| sun | #FFD94B | #0C0C0C | #0C0C0C | Cover, 03 Money, footnote |

Answer tones (option 1…7) change per section, never its field colour and never black (black is
the type and the flower), so no illustration block is painted black.

## Charts: pixel sheets

Every chart sits straight on its section's colour: no frame, no paper card. A faint grid of
cells (36 × 26, hairlines in the section's type colour at 14 %) and the answers painted as
cells. Each section has its own seven answer colours that never include its field colour
(per pair in `brand.css`). Cards are separated by a hairline rule in the type colour.

- **Ridges** (one answer allowed): layers stacked from the bottom in option order, each with
  a wavy thickness; its area on the sheet is its share. Key underneath.
- **Bars** (ordered ranges, 1–5 scales): one band of columns per answer, height by share,
  tops broken into steps. Labels under the bars. A 1–5 scale also gets a line under its
  question that says what 1 and 5 mean.
- **Wave** (several answers): answers side by side, each a burst mirrored around an ink line,
  height by share, spiky. Key underneath.
- Charts grow column by column when they scroll in (from the bottom, or from the centre
  line for the wave), eased with `--ease-out-smooth`.
- Pointing at a cell or a key row (or tapping it) focuses that answer; the rest fade back.

## Illustrations: construct

Each chapter (and the footnote) gets one picture built the way kv-posters' Construct
builds a poster: coloured blocks on the module grid, then a flower or a spiral of
overlapping discs, its interior see-through. Every element appears in four beats:

1. a dashed bounding box with corner ticks, a centre cross and a `W × H` size label;
2. a note typed in beside it (the chapter's survey questions, `Q01 / 18` and the text);
3. its outline draws on, with anchor squares, bezier handles and a pen tip;
4. the finished element snaps in while the marks fade.

The construction steps at 12 fps, with a steep quintic ease-out (marks shoot out, then
settle). Blocks finish as pixels: painted at 120 × 120, snapped to the section's palette,
scaled with `image-rendering: pixelated`. The flower and spiral are never pixelated and
always black with a fine 1 px outline, whatever the section: they draw crisp on their own
canvas at device resolution, and the marks on another. A chapter builds in about 2.7 s. Block
colours are the section's answer tones (never its field colour) and block sizes follow the
first question's answer shares. After building, the motif keeps turning slowly and the
picture leans toward the pointer. Under reduced motion only the finished picture shows.

## Motion at 12 fps, with a boil

Everything moves at 12 frames per second, like hand-made stop motion (`lib/motion-now/frames.ts`):
CSS transitions use stepped ease-out curves (`--mn-f150 … --mn-f900`, `linear()` with held
values), staggered delays snap to whole frames, the marquee and spins use `steps()`, and JS
loops (count-up, tilt, illustrations) quantize their time.

Type, charts, posters and illustrations share a marker look: an SVG turbulence displacement
(`ui/boil.tsx`) roughens every edge, and its seed changes every frame (three seeds at 12 fps),
so lines boil like re-traced drawings (2 px on text, charts and art). Under reduced motion it
stops on one seed: rough, still.

Titles (cover and poster titles, chapter titles, numbers, top answers, question headlines) get the ink
treatment of the "What the tech!" marker pieces: the letters are sampled on a block grid so the
edge steps in small pixels (6 / 4 / 2 px) that hug the glyph, with the corners of the steps rounded
(light blur + hard alpha threshold). Solid letters, open counters, no bites or bending. Three
strengths sized to the type (l / m / s, chosen per element and breakpoint) and three seeds, each
held for 3 frames (4 swaps a second). The regular-weight headlines and numbers use thin sets
that erode the strokes a touch first. Each seed shifts the pixel grid, so the pixels flicker while
the letters stay still.

## Index

Line markers, never squares.
