# OPTIMAL: project brief

Paste this into Claude to continue the project. It describes the app after the Stage 4 refinement of 2026-12-24.

## Latest change: Stage 4 refinement

The owner counts this as Stage 4 and wants no new stage opened. The app is dark, in the owner's palette of espresso, taupe, mist, slate and steel with black. Navigation is a floating bar with the five tabs; an open workout fills the screen and is one tap away from every other tab. 23 of the 62 exercises have 3D pictures, rendered again as a grey figure on graphite equipment. The other 39 are drawings in the same colours. Several saving and sync faults were fixed. The owner has not judged the result yet. The look before this is commit `d0814d0`.

## What it is

OPTIMAL is a mobile workout tracker with an AI strength coach. Plain HTML, CSS and JavaScript: no framework, no build step, no runtime dependencies. It is hosted as a claude.ai artifact named OPTIMAL, which provides account storage (`db`), the coach (`sample`) and the signed-in person (`user`). Outside Claude it saves in that browser only and the coach is off. A second copy is on Netlify (https://optimal-workout.netlify.app, private, no coach or sync, updated by hand). There is no installable iPhone app.

- Code: `noansr06-eng/optimal-alpha-ui-polish`, branch `main`. 
- Read first: `DEVELOPMENT_STATUS.md` (where it stands), `CHANGELOG.md` (what changed), `README.md` (files, stored data, tests), `docs/DESIGN.md` (design system), `docs/STAGE-3-REVIEW-BRIEF.md` (number entry, sync, readiness, plan checks).

## What it does

- **Today:** split rotation, optional readiness check-in, today's workout, last 7 days, recent workouts. Sets by muscle are on Progress.
- **Exercises:** 62 exercises with search, muscle and equipment filters, favorites and the person's own exercises. Each page has a moving demonstration, steps, muscle map, strength chart, records and history.
- **Workout:** weight, reps, RIR, warm-up, drop, rest-pause and failure sets, previous performance, rest timer, exercise swap, saved workouts, splits and variations.
- **Progress:** eight weeks of sets, volume or workouts, muscles trained, strength trends, records, history.
- **Coach:** answers from the training log and today's check-in, builds and reviews workouts. Plans can be edited, started or turned down.

## Must keep working

- The RIR question after logging, "Is that right?" for unusual entries, and the unlogged-set list at finish.
- Strict number entry: nothing is guessed, dropped or saved as 0.
- Resuming an open workout, moving it between devices, and combining two versions of a finished one.
- Truthful save status and automatic reconnecting.
- Readiness suggestions and plan checks advise. They never change or block a plan by themselves.
- Data saved by older versions. Do not rename stored fields.
- An exercise without its own picture or drawing shows an equipment symbol, never a similar exercise.

## Files

`data.js` library and splits, `guides.js` instructions, `art.js` pictures and drawings, `pics/` 3D pictures, `engine.js` records and number rules, `plans.js` readiness and plan limits, `store.js` saving and sync, `coach.js` and `markdown.js` coach, `progress.js` Progress tab, `app.js` other screens, `styles.css` design tokens and styles. Scripts load as globals in the order in `index.html`.

## After every change

Follow `CLAUDE.md`: verify, update `CHANGELOG.md` and `DEVELOPMENT_STATUS.md`, push to `main`, update the hosted app, give a source ZIP and a web app ZIP, and post the 10-section report. The owner's full workflow is `docs/WORKFLOW.md`.

## Known limits

- Not tested in Safari on a real iPhone. Check the notch, the keyboard over number fields, animation and timer sound.
- 39 exercises still have drawings, so a workout can mix the two styles.
- 3D pictures need a connection the first time. Without one, the drawing is shown.
- Tests use a simulated account and scripted coach replies.
- Exercise instructions were not reviewed by a certified coach.
- Body measurements do not exist yet.
- When two offline devices change the same setting, or the same day of the same split, the newest change to it wins. Everything else both changed is kept.

## Next

1. The owner uses it for one real workout on an iPhone and says what is awkward and whether the look is right.
2. Render the remaining 39 exercises, starting with the Upper, lower and Full body splits. This finishes Stage 4.
3. Decide on body measurements in Progress.
