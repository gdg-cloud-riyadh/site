# Add a 2027 calendar page

The 2027 series is in `data/events-2027.json`, but only the next event shows up on the home page.

## What to build

A page at `/calendar/` (nav label "Calendar") that lists every 2027 event in date order. Each event shows:

- the date with `formatDate()` and the time
- the title and summary
- a "Register" link when `url` is set
- a small label when `status` is `draft` or `planned`, so people know the date may move

## Done when

- [ ] `/calendar/` is registered in `src/pages/index.mjs` and appears in the nav
- [ ] Events are sorted by date, and a test proves it
- [ ] A test checks that a draft event shows its label and a published one shows its Register link
- [ ] `npm test` passes, with no existing test removed or skipped
