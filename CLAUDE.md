# OPTIMAL: instructions for Claude

The owner's permanent workflow applies to every task here:

@docs/WORKFLOW.md

The rest of this file is how that workflow applies to OPTIMAL.

## Before starting

Read `DEVELOPMENT_STATUS.md` (where the project stands) and `docs/BRIEF.md` (what the app does and what must keep working). For any visual change, also read `docs/DESIGN.md`. It is the established design direction.

## The app

Plain HTML, CSS and JavaScript. No framework, no build step, no runtime dependencies. Scripts load as globals in the order in `index.html`. `README.md` says what each file holds.

- Do not rename stored fields. Data saved by older versions must still open.
- Keep everything in the "Must keep working" list in `docs/BRIEF.md`.
- Do not remove existing functionality unless the owner authorizes it.
- Everything tappable is at least 44 by 44px, and layouts must hold from 320px wide.

## Verify

```
npm ci
npm run test:setup      # skip if Playwright's Chromium is already installed
npm test                # unit and browser tests; fails if any check fails
```

Never weaken, skip or delete a test to make it pass. For a visual change, also look at the changed screens at 320, 375, 390 and 430px and check the console for errors. Say plainly that Safari on a real iPhone, a real account and real coach replies are not covered by these tests.

## Finish every task

1. Compare the hosted app with the code you started from: build that commit with `npm run single` and compare checksums. If the hosted app has something newer, merge that first.
2. Add an entry at the top of `CHANGELOG.md`: added, improved, fixed, files, how it works, tests with results, limits.
3. Update `DEVELOPMENT_STATUS.md`: stage, last task, test result, known issues, next step.
4. Update `docs/BRIEF.md`, `docs/CHATGPT-BRIEF.md`, `docs/DESIGN.md` and `README.md` where they are no longer true.
5. Commit, push, and bring `main` up to date. The owner wants `main` updated after every finished change. Never force-push it. Confirm the commit on GitHub and check the Tests workflow.
6. Update the OPTIMAL artifact, https://claude.ai/artifact/9CbWcM83Tc9cEnE9VkzBEm, with one file only: `dist/single/index.html` from `npm run single`, published as `index.html`. The owner downloads it to test it elsewhere, and separate files arrived as a folder of pictures. Run `npm run test:single` first. Keep its address, capabilities (`db`, `sample`, `user`) and stored data. If no app file changed, confirm that the hosted file matches a build of `main` instead.
7. Give the owner the app as one HTML file they can open, the code-only HTML file for AI assistants (`dist/light/index.html`), `preview/optimal-preview.png` to show them the real look, and a source ZIP. None may contain secrets, `node_modules/` or caches. None is an iPhone installation package, so say so.
8. Post the 10-section report from the workflow in the chat.

This repository is public. Never commit secrets, private details about the owner, or real workout data.
