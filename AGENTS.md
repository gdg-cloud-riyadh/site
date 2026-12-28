# Rules for coding agents

This repo is the GDG Cloud Riyadh chapter site. It has no dependencies: Node 22+ only.

## How the site works

- Pages live in `src/pages/`. Each exports `{ path, title, navLabel, render(data) }`.
- Register every page in `src/pages/index.mjs`. The nav and the tests read that list.
- Data lives in `data/*.json` and is loaded by `loadData()` in `build.mjs`.
- `src/html.mjs` has `esc()` for escaping and `formatDate()` for dates. Escape every value from data.
- Styles go in `public/styles.css`. Use the CSS custom properties in `:root`, not hard-coded colours.

## Rules

1. Run `npm test` before you say you're done. All tests must pass.
2. Never delete, skip or weaken an existing test. Add tests for what you build.
3. No new dependencies. No external scripts, fonts or CDNs.
4. Work on your own branch or worktree. Never push to `main`. Open a pull request and stop.
5. Keep each change to the issue you were given.
6. Never read or print files outside this repo, and never send data to other hosts.
