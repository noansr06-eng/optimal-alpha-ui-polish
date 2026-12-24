# Changelog

One entry per completed task, newest first. Where the project stands now is in [DEVELOPMENT_STATUS.md](DEVELOPMENT_STATUS.md). Each entry says what was added, improved and fixed, which files changed, how it works, what was tested and what is still open.

Entries before 2026-12-24 were written afterwards from the commits, the project documents and the GitHub Actions logs.

## 2026-12-24: OPTIMAL on Netlify

No app file changed. The app looks and works as before.

**Added**
- A second hosted copy on Netlify, project `optimal-workout`: https://optimal-workout.netlify.app. Netlify made it private, so it asks for a login to the owner's Netlify team.
- `netlify.toml`: what Netlify publishes, and three standard security headers.

**Improved**
- `README.md` says how the two hosted copies differ and how to update the Netlify one. The briefs mention it.

**Fixed:** nothing.

**Files:** `netlify.toml` (new), `.gitignore`, `README.md`, `CHANGELOG.md`, `DEVELOPMENT_STATUS.md`, `docs/BRIEF.md`, `docs/CHATGPT-BRIEF.md`.

**How it works:** Netlify copies `index.html`, `styles.css`, the root `.js` files, `fonts/` and `pics/` to `dist/` and publishes only that folder. Nothing is compiled. The files were uploaded once by hand; the project is not connected to GitHub.

**Tests:** `npm test`, 405 checks passed, 0 failed. The `dist/` folder was also opened locally in Chromium at 320, 375, 390 and 430px: all five tabs open, no console errors, no missing files, no sideways scrolling. An open workout survives a reload. The coach says it only runs inside Claude. Netlify reports the deploy as ready and published. The hosted Claude app's code, styles and font have the same checksums as `main`, so it was not published again.

**Limits**
- On Netlify there is no account sync and no coach. Workouts stay in that browser and are not shared with the copy in Claude.
- The live Netlify page itself was not opened by the tests, because it is behind the login.
- Netlify counted 268 new files where `dist/` has 270. Probably it already stored two identical files, but this was not confirmed.
- A push to GitHub does not update the Netlify copy.

## 2026-12-24: permanent workflow and project records

No app file changed. The app looks and works as before.

**Added**
- `docs/WORKFLOW.md`: the owner's permanent development rules for all projects.
- `CLAUDE.md`: loads those rules in every Claude Code session on this repository, and adds what is specific to OPTIMAL: what to read first, how to verify, how to finish a task.
- `CHANGELOG.md` and `DEVELOPMENT_STATUS.md`: the records another assistant, such as ChatGPT, reads to follow the project.

**Improved**
- `README.md`, `docs/BRIEF.md` and `docs/CHATGPT-BRIEF.md` point to these files. The "After every change" list in `docs/BRIEF.md` now refers to `CLAUDE.md`, so there is one list to keep up to date.

**Fixed**
- The "Next" list in `docs/BRIEF.md` skipped from 2 to 4.

**How it works:** Claude Code reads `CLAUDE.md` when a session starts, and the `@docs/WORKFLOW.md` line in it loads the rules. `docs/WORKFLOW.md` has no OPTIMAL details, so it can also be copied to `~/.claude/CLAUDE.md` on a computer to apply to every project there.

**Tests:** `npm test`, 405 checks passed, 0 failed. The hosted app's code, styles and font have the same checksums as `main`, so it was not published again.

**Open:** the rules reach other projects only once the global file is installed on the owner's computer.

## 2026-12-23: Stage 5, premium design (0.5.0)

Commits `594ae22` (proposal), `69c5c75` (in the app), `ebfbce2` (documents).

**Added**
- Moving 3D pictures for 23 of the 62 exercises, including every exercise in the Standard push, pull, legs plan.
- 3D front and back muscle map on Progress and exercise pages. Each muscle lights up by its sets in the last 7 days.
- `tools/render3d/`: the Blender scenes behind the pictures.

**Improved**
- New look on every screen: green for training and pictures, chalk for reading, gold only for the main action. Rows with lines replace cards. New typeface, Mona Sans.
- Home is now Today and starts with the day's workout. On Workout, the open set is the largest thing.

**How it works:** `art.js` uses the pictures in `pics/` for the ids in `PICS`. Other exercises keep their drawings, which also stand in when a picture cannot load. Colours and type are tokens in `styles.css`.

**Files:** `styles.css`, `app.js`, `art.js`, `progress.js`, `index.html`, `fonts/`, `pics/`, `tools/render3d/`, `preview/`, tests and documents. `engine.js`, `store.js`, `plans.js`, `coach.js` and `data.js` did not change.

**Tests:** 405 checks passed, 0 failed on GitHub Actions for `69c5c75` and `ebfbce2`. The run for `594ae22` passed too.

**Open:** 39 exercises still have drawings. Not tested in Safari on a real iPhone. The owner has not judged the look yet.

## 2026-12-23: Stage 4, new design, exercise guides, Progress

Commits `4a14414`, `553ea4b` (Stage 3 merged in), `1485e8a`.

**Added**
- Exercises and Progress tabs, with search, filters, strength charts, records and history.
- A drawn, moving demonstration, instructions and a muscle map for all 62 library exercises (`art.js`, `guides.js`, `progress.js`).

**Improved**
- New design system and five-tab navigation. Its look was later replaced by Stage 5.
- All controls at least 44px, also on a 320px screen.

**Fixed**
- When two devices edited the same finished workout and both edits carried the same time stamp, the later one silently replaced the other. They are now combined (`store.js`). Two tests force this case.

**Tests:** on GitHub Actions, `553ea4b` had 399 checks passed and 1 failed ("deleting on one device does not erase newer edits from the other"). `1485e8a`, with the time stamp fix, had 402 passed, 0 failed.

## 2026-12-23: Stage 3, number entry, sync, readiness, plan checks

Commits `2a42373`, `81afb9e`, `e03bb58`, `371cde1`, `c5a05c5`, `322989f`. The full account is in [docs/STAGE-3-REVIEW-BRIEF.md](docs/STAGE-3-REVIEW-BRIEF.md).

**Added**
- Optional daily readiness check-in, with suggestions the lifter can use or leave (`plans.js`).
- Plan checks for size, repetition and sudden increases.
- Recovery and plan limits in what the coach is told.
- One test command, automatic tests on every push, unit tests.

**Improved**
- Save status shows what is really pending, and reconnecting is automatic.
- iPhone layout: safe areas, keyboard, touch targets.

**Fixed**
- `12abc` was read as 12, `1e3` as 1000 and `1,350` as 1.35. Such entries are now refused with a reason.
- A logged set edited to something unusable was saved as 0 or dropped. It must now be corrected first.
- The app said everything was saved while changes were still waiting.
- Sync stopped until the app was reopened if the account connection failed.
- One record that could not be written blocked all the others.
- Numbers passed to `readEntry` skipped some of the rules for typed text.

**Tests:** 364 checks passed, 0 failed on `371cde1`, and 371 passed, 0 failed on `322989f`.

## 2026-12-23: Stage 2, workout safety and reliability

Commits `a99368f`, `81a23b4`, `361864b`.

**Added**
- One-tap RIR question after a set logged without it.
- "Is that right?" for unlikely weights and reps, based on real history.
- A list of entered but unlogged sets when finishing.
- "Continue here" to move an open workout between devices.
- A question before a finished workout is deleted.

**Improved**
- The app reopens straight into an open workout, at the same exercise and set.
- Previous performance is matched block by block when an exercise repeats.

**Fixed**
- One workout finished on two devices could appear twice in history. The copies are now combined, and sets logged differently are kept until the lifter picks.
- Separate edits to one finished workout no longer replace each other.

**Tests:** 244 checks existed at the end of this stage.

## 2026-12-23: Stage 1, alpha

Commits `85c0e55`, `fd69508`, `bca217f`.

**Added**
- The first published app: workout logging, exercise library, splits, saved workouts and AI coach.
- Safe Markdown for coach replies (`markdown.js`), browser tests, README and preview.

**Improved**
- Set logging, data safety, Home and the visual system.
