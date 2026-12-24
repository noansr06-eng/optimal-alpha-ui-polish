# Changelog

One entry per completed task, newest first. Where the project stands now is in [DEVELOPMENT_STATUS.md](DEVELOPMENT_STATUS.md). Each entry says what was added, improved and fixed, which files changed, how it works, what was tested and what is still open.

Entries before 2026-12-24 were written afterwards from the commits, the project documents and the GitHub Actions logs.

## 2026-12-24: Code-only copy for AI assistants

The owner gave a one-file copy to Gemini, which said it was incomplete. The files were complete. Likely cause: assistants read a file as text and stop partway, and most of the text was picture data.

- **Added:** nothing.
- **Improved:** the light copy (`dist/light/index.html`) is code only: 0.24 MB instead of 1.9 MB. Exercises show their moving line drawings, the muscle map is left out, and the text is in the device's font. Its first lines say so, and its last line is a mark, so a reader can tell whether it got everything.
- **Fixed:** nothing in the app. The full app looks and works as before.
- **Files:** `tools/single.js`, `tests/single.js`, documents.
- **Tests:** `npm test`, 506 checks passed, 0 failed. `npm run test:single`, 445 passed, 0 failed. One check fewer than before: the light copy has no muscle map, font or pictures to check, and has its own checks instead.
- One GitHub run on `main` (`dfb922e`) failed 1 of 506 checks: the new movement check watched one second of a 3.4 second rep and caught its pause. It now watches up to a whole rep and asks for five different frames instead of three.
- **Limits:** not tested in Gemini or ChatGPT.

## 2026-12-24: The app as one file

The owner's downloads of the hosted app showed up as pictures, so it could not be tested in ChatGPT. Likely cause: the app was 222 separate files, 208 of them pictures.

**Added**
- `tools/single.js` (`npm run single`) puts styles, font, scripts and pictures into one HTML file. The hosted app is now that one file.
- A light copy for tools with a small upload limit: 2 MB, with small exercise pictures that do not move.
- A message for previews that cannot run the app, such as a phone's file preview: open it in a browser.
- `tests/single.js`, 40 checks, and `npm run test:single`, which runs every browser test on the one-file app.

**Improved**
- Exercise pictures take 8 instead of 12 MB. Same sizes, more compression, compared side by side.

**Fixed**
- The hosted app is no longer a folder of mostly pictures, but one file that opens as the app.

**Files:** new `tools/single.js`, `tests/single.js`. Changed `art.js`, `pics/`, `package.json`, `tests/`, `tools/render3d/pack.py`, `CLAUDE.md` and documents.

**How it works:** the code comes first in the file (under 0.6 MB) and the pictures last, so the app can be used while they arrive. `art.js` asks `PACK` for each picture when it exists, and uses `pics/` otherwise. The source stays separate files.

**Tests**
- `npm test`: 507 checks passed, 0 failed. `npm run test:single`: 445 passed, 0 failed.
- First run failed (69 checks): a new helper in `art.js` had a name that was already used. Renamed.
- Both files opened alone from disk: all five tabs, exercise page, a logged set kept after reopening, no errors.

**Limits**
- Not tested: what ChatGPT accepts or can run, the download button of the Claude app, a real iPhone.
- The hosted app is now loaded whole, 11 MB, where pictures used to load one by one. The code still comes first.
- Outside Claude there is no coach or account sync.

## 2026-12-24: Design document wording, after an Impeccable check

No app file changed. The owner asked for `/impeccable doctor`, a check of the design documentation.

- **Added:** nothing.
- **Improved:** in `docs/DESIGN.md` the headings "Colour" and "Type" are now "Colors" and "Typography", the names design tools look for. The rules under them are unchanged.
- **Fixed:** the muscle map line named its two pictures in a shorthand that read as one missing file. Both names are written out.
- **Files:** `docs/DESIGN.md`, `CHANGELOG.md`, `DEVELOPMENT_STATUS.md`.
- **Tests:** `npm test`, 467 checks passed, 0 failed. The check run again: both warnings gone.
- **Limits:** the check still offers a shortened design document. Not used: it keeps only a list of component names, and the rules should stay in one place.

## 2026-12-24: Stage 4 refinement: new design, navigation, all exercises in 3D, sync fixes

The owner asked for Hevy's easy navigation with the finish of Apple Health, as an own identity, in a palette of espresso, taupe, mist, slate and steel with black. This is Stage 4. Older entries call the green and cream look Stage 5; the owner did not open that stage, and this replaces its look.

**Added**
- Floating bar with the five tabs. An open workout fills the screen, and an arrow leads back to the tab it was opened from.
- Workout bar above the tabs on every other tab: name, sets done or rest left, time. One tap returns to the workout.
- Progress starts with this week in one sentence, compared with the week before.
- Workouts from the coach are marked as suggestions that change nothing until they are saved or started.
- Moving 3D pictures for the 39 exercises that had only drawings. All 62 library exercises now have one, each on its own equipment.
- `tests/stage4.js`, 60 checks.

**Improved**
- One dark design on every tab instead of green and cream halves. Calmer headings, one level of cards, one main colour for actions, charts in slate, red only for working muscles.
- Today: the workout, its picture and Start come first, and Start is in view on short phones. Sets by muscle are now only on Progress, where they were already shown.
- Exercises: rows grouped by muscle instead of large tiles in two columns.
- Workout: the reps-left question and rest timer share one tray. While all is well, sync status is a dot; words return when something needs attention.
- The 23 existing 3D exercises and the muscle map rendered again in one look with the new ones: grey figure, graphite machines, clear red. Drawings use the same colours and remain as the fallback.
- Each exercise's movement is one file with its frames side by side, painted on a canvas, instead of 8 or 10 separate pictures. It arrives in one request.
- Movement only marks a change: tab, sheet, logged set, press. It stops with reduced motion.

**Fixed**
- The question and rest timer could cover the Log button on small phones. After each set the next Log button now scrolls above them. Cause: nothing moved the page when the tray appeared.
- Two windows open on one device overwrote each other. Cause: each wrote its own full copy to shared storage. Each now takes in what the other saved.
- One account write that never answered held up all later ones. Each write now has 20 seconds, the others go on, and it is tried again. If an older copy arrives late, the newer one is sent again.
- Splits, favorites, settings, saved workouts, own exercises and check-ins changed on two offline devices: the last one won and the other changes were lost. They are now combined.
- Typing in a set whose workout was just finished in another window caused a script error.
- The layout check in `tests/safety.js` failed now and then on slow machines. Cause: it measured a sheet that was still sliding in, where 44px reads as 43.99997px. It now waits until the sheet has stopped (`still` in `tests/lib.js`). The rule is unchanged.

**Files:** `styles.css`, `app.js`, `progress.js`, `store.js`, `art.js`, `index.html`, `pics/` (all), `tools/render3d/` (`scenes2.py`, `batch.py` and `draft.py` new; `look.py`, `pack.py`, README), `tests/stage4.js` (new), `tests/lib.js`, `tests/run.js`, `tests/test.js`, `tests/safety.js`, `tests/stage3.js`, `tests/audit.js`, `preview/`, and the project documents.

**How it works:** Every colour and size is a token at the top of `styles.css`. `render()` marks the page as `training` (workout on screen) or `live` (workout open, other tab), and the styles follow. In `store.js`, the first unsent change to a record keeps the version it started from in `base`, saved on the device. When the account holds something newer, `merge3` compares both with that version and keeps the changes of both. The same field changed twice: newest wins. Stored fields are unchanged; `base` is a new, optional part of the storage on the device, and is not sent to the account. `absorb` reads what another window saved.

**Tests:** `npm test`, 467 checks passed, 0 failed. Existing tests were changed only where navigation changed: during a workout they tap the arrow before a tab, and two keyboard checks look at the workout header instead of the hidden tabs. The checks on the drawings now call the drawings directly, because the app shows 3D pictures first. The picture check now requires all 62. No check was removed. All five tabs, an exercise page and an open workout looked at in Chromium at 320, 375, 390 and 430px: no console errors, no missing files, no sideways scrolling. Every 3D exercise was looked at at both ends of the rep, and the 39 new ones frame by frame. Text contrast measured: 4.7:1 or better.

**Limits**
- Stage 4 stays open until the owner agrees with the look.
- The Netlify copy was not updated and still has the old look.
- Not tested: Safari on a real iPhone, a real account, real coach replies.
- Exercise form has not been checked by a coach.
- `pics/` grew from about 6 to 12 MB. The app loads a movement only when its exercise page is opened.
- A version of the hosted app can hold 512 files. It now has about 220.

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
