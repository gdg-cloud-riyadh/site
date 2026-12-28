# Support dark mode

The site is light only. It should follow the system setting.

## What to build

In `public/styles.css`, add a `@media (prefers-color-scheme: dark)` block that redefines the
colour custom properties from `:root`. Every colour in the stylesheet must come from a custom property,
so nothing stays light in dark mode. Keep text contrast at WCAG AA (4.5:1) or better.

## Done when

- [ ] The dark block redefines every colour property that `:root` defines, and a test checks that
- [ ] A test checks there are no hard-coded colours outside `:root` and the dark block
- [ ] The layout doesn't change between light and dark (only colours)
- [ ] `npm test` passes, with no existing test removed or skipped
