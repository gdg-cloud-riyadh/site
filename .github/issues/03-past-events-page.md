# Add a past events page

`data/past-events.json` has every session since 2025. We want one page people can browse.

## What to build

A page at `/events/` (nav label "Past events"), newest first. Each event shows the date, title,
format (online or in person) and links to the event page, the slides and the recording.
Leave out a link when its value is empty. Don't show a broken or empty link.

## Done when

- [ ] `/events/` is registered in `src/pages/index.mjs` and appears in the nav
- [ ] Events are sorted newest first, and a test proves it
- [ ] A test checks that an event with no slides link renders no slides link
- [ ] `npm test` passes, with no existing test removed or skipped
