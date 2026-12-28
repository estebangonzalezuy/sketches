# Motion Studios Index — How It Works

## What It Does

1092 motion design and animation studios to browse three ways: a compact table, columns (country, city, studio) and a
map. It looks like a spreadsheet: lettered columns, numbered rows, ruled cells, and the views as sheet tabs along the
bottom. The three share the same search, place and saved studios, so switching keeps your place.

## Architecture

```
data/studios.csv ─▶ build-data.ts ─▶ parse-csv.ts ─▶ data/studios.json   (run by hand, committed)
                                                          │
page.tsx (server) ─▶ studios-index.tsx (client) ◀── data.ts
                          │  useUrlState ◀─▶ ?view= &q= &country= &city= &saved= &sort= &studio=
                          │  useMarks    ◀─▶ localStorage (saved studios, notes)
                          │
                          │  pool    = search + saved
                          │  results = pool + country + city
        ┌─────────────────┼─────────────────┐
        ▼                 ▼                 ▼
    TableView        ColumnsView         MapView ─▶ pins.ts (places → clusters → labels)
     results          pool, results       pool      land.ts (projection, outline)
        └─────────────────┴─────────────────┘
                          ▼
            StudioPanel / CityPanel (side pane)
```

## Updating the data

1. Edit `data/studios.csv`. Several values in one cell are separated by `; `. Leave unknown cells empty.
2. Run `npx tsx app/prototypes/motion-studios-index/build-data.ts` from `playground/`.
3. `npm test` fails if the JSON and the CSV don't match.

Sources: numbers 1 to 500 come from School of Motion's free book *500 Studios* (names, places and websites
only; its descriptions are their text and are not here). Numbers above 500 were found by web search to cover
more countries, and `source` holds the page that backs each one. Those facts come from search results; the pages
were not opened. A website is filled only when a source states it, and stays blank when sources disagree. **This repo is public: only add data that may be shared.**

The importer cleans form and never adds facts: it adds `https://` to bare domains and merges spellings of
one place (`PLACE_ALIASES`). Fields the sources leave blank stay blank. DAQ Studio has no website here because the
book prints another studio's address for it.

`data/places.json` holds `"Country|City": [lng, lat]` from GeoNames (CC BY 4.0, credited in About); a few
districts were placed by hand. A new city needs a line there to show on the map. A test lists the cities
that have none because GeoNames lacks them.

## Frontend

- **State**: the URL query holds everything but saved studios and notes, so any view can be shared.
  Filters replace the history entry; switching view pushes one. The page is prerendered unfiltered and
  applies the query after hydration.
- **Table**: sort by studio, city or country from the header row; filter by country and city, with counts, from the
  icon in each header (its own row on phones). The website column shows from `lg`. The header sticks inside the
  scroller, so it stays aligned with the rows.
- **Columns**: `cities.ts` lists each country's cities. Phones show one column at a time.
- **Map**: cities closer than a tap target merge into one pin with the total; tapping it zooms until it
  splits. A single city opens its list. Pins count offices, so a studio in three cities counts in each.
  The land outline (`world-atlas`, 50m) loads only with the map and is drawn on a canvas; pins are buttons.
- **Saved and notes**: `playground:motion-studios-index:marks`, in this browser only.
- **Keyboard**: ↑ ↓ choose the next item, ← → change column, Esc closes the panel or clears the search.
- **Responsive**: the page never scrolls, its panes do. The side pane covers the lower half below `lg`.
- **Color**: theme tokens plus four fixed colors in `index.css`: light blue headers, yellow for the current row and
  active filters, green for the open tab, the current row number and the current pin. Pins are orange from 40
  studios, yellow from 10, light blue below.
- **Motion**: only the map's zoom, which is instant with `prefers-reduced-motion`.

There is no API, no runtime request to other sites, and no AI.

## Key Dependencies

`d3-geo`, `d3-zoom`, `d3-selection`, `d3-transition`, `topojson-client`, `world-atlas` (map only). Archivo Narrow
comes from `public/shared/fonts/mb/`.

## Component Tree

```
StudiosIndex
├── Toolbar
├── TableView ─ TableHead, TableRow ×n
├── ColumnsView ─ ColumnList ×3
├── MapView ─ MapLand, MapPin ×n
├── AboutView
├── StudioPanel | CityPanel ─ SidePane
└── SheetBar
```

## Error Handling

- No results: "No studios match." in the table and Clear in the sheet bar.
- Unknown values in the URL are ignored (view, sort, studio) or give no results (country, city).
- Missing fields read "Unknown". If the land outline fails to load, the pins still work.
- Blocked storage only means saved studios and notes aren't remembered.

## File Structure

```
motion-studios-index/
├── page.tsx, metadata.json, index.css
├── data/                             studios.csv, studios.json, places.json
├── build-data.ts, parse-csv.ts       CSV to JSON
├── data.ts, types.ts                 studios, source credit
├── filters.ts, cities.ts, pins.ts, url-state.ts   pure logic
├── land.ts, item-keys.ts             map outline, arrow keys
├── studios.test.ts
├── use-url-state.ts, use-marks.ts, use-map-zoom.ts
└── studios-index, toolbar, sheet-bar, table-view, table-head, table-row, columns-view, column-list, map-view, map-land,
    map-pin, side-pane, studio-panel, city-panel, about-view (.tsx)
```
