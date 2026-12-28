# Add a map of Saudi GDG chapters

`data/chapters.json` lists the GDG chapters in Saudi Arabia with city coordinates.

## What to build

A page at `/chapters/` (nav label "Chapters") with:

- an inline SVG map: one dot per city, placed from `lat` and `lng` with a simple linear projection
  over Saudi Arabia (roughly latitude 16 to 33, longitude 34 to 56). No map library and no external tiles.
  Size each dot by the number of chapters in that city.
- a list below the map, grouped by city, showing each chapter's name, type (city or campus) and members
- the data source line from `chapters.json`

## Done when

- [ ] `/chapters/` is registered in `src/pages/index.mjs` and appears in the nav
- [ ] The SVG has one dot per city, and a test checks the count against the data
- [ ] The SVG has a `<title>` for screen readers
- [ ] `npm test` passes, with no existing test removed or skipped
