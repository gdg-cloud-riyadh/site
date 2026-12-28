# Add a talk bank page

`data/talk-bank.json` lists topics we want speakers for. Nobody can see them yet.

## What to build

A page at `/talks/` (nav label "Talk ideas") with one card per topic: title, level, length,
description and its links. End the page with a line pointing people to the speaker form at `/speak/`
once that page exists; until then, point them to the chapter page in `data/site.json`.

## Done when

- [ ] `/talks/` is registered in `src/pages/index.mjs` and appears in the nav
- [ ] Every topic in `data/talk-bank.json` renders, and a test checks the count matches
- [ ] Every link opens the URL from the data, and a test checks one of them
- [ ] `npm test` passes, with no existing test removed or skipped
