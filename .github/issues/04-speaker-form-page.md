# Add a speaker form page

We want people to apply for a 2027 slot. There's no backend, so the form posts to whatever URL
is in `data/site.json` under `speakerFormAction` (a Google Form or similar, set later).

## What to build

A page at `/speak/` (nav label "Speak") with a short intro and a form with these fields:
name, email, talk title, a short abstract, level (beginner, intermediate, advanced)
and preferred month. Name, email, title and abstract are required.

If `speakerFormAction` is empty, show the form disabled with a note to message the organizers
on the chapter page instead.

## Done when

- [ ] `/speak/` is registered in `src/pages/index.mjs` and appears in the nav
- [ ] Every input has a `<label>`, and a test checks that
- [ ] A test checks the required fields have `required`
- [ ] A test checks the disabled state when `speakerFormAction` is empty
- [ ] `npm test` passes, with no existing test removed or skipped
