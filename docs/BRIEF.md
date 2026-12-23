# OPTIMAL: project brief

Paste this into Claude to continue the project. It describes the app after Stage 5.

## Latest change: Stage 5 design

The whole app has a new look: green for training and pictures, pale chalk for reading, gold only for the main action. 23 of the 62 exercises have 3D pictures that move, including every exercise in the Standard push, pull, legs plan. The other 39 use the drawings, recoloured. Only the look changed. The owner asked to see it in the app and has not commented on it yet, so ask before extending it. The look before this is commit `1485e8a`.

## What it is

OPTIMAL is a mobile workout tracker with an AI strength coach. Plain HTML, CSS and JavaScript: no framework, no build step, no runtime dependencies. It is hosted as a claude.ai artifact named OPTIMAL, which provides account storage (`db`), the coach (`sample`) and the signed-in person (`user`). Outside Claude it saves in that browser only and the coach is off. There is no installable iPhone app.

- Code: `noansr06-eng/optimal-alpha-ui-polish`, branch `claude/epic-hopper-9vyoq8`. It contains Stages 1 to 5. `main` still ends at Stage 2.
- Read first: `README.md` (files, stored data, tests), `docs/DESIGN.md` (design system), `docs/STAGE-3-REVIEW-BRIEF.md` (number entry, sync, readiness, plan checks).

## What it does

- **Today:** split rotation, optional readiness check-in, today's workout, last 7 days, recent workouts.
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

1. Run all tests: `npm ci`, `npm run test:setup`, `npm test`. Fix failures. Do not weaken a test to pass it.
2. Compare the hosted app's files with the code you started from. If it has something newer, merge that first.
3. Commit and push to GitHub.
4. Update the OPTIMAL artifact: `index.html`, `styles.css`, `fonts/`, `pics/` and the `.js` files only. Keep its address, capabilities and stored data.
5. Update this brief.
6. Give a source ZIP, a web app ZIP, and a report of what was added, changed, fixed, tested and still open. No secrets in any of them.

## Known limits

- Not tested in Safari on a real iPhone. Check the notch, the keyboard over number fields, animation and timer sound.
- 39 exercises still have drawings, so a workout can mix the two styles.
- 3D pictures need a connection the first time. Without one, the drawing is shown.
- Tests use a simulated account and scripted coach replies.
- Exercise instructions were not reviewed by a certified coach.
- Body measurements do not exist yet.
- For splits, favorites, settings and check-ins changed on two offline devices, the latest change wins. Only finished workouts are combined.
- On a 320 by 568 screen, the RIR question and rest timer together cover much of the workout.

## Next

1. Use it for one real workout on an iPhone and note anything awkward.
2. Render the remaining 39 exercises, starting with the Upper, lower and Full body splits.
3. Bring `main` up to date with this branch.
4. Decide on body measurements in Progress.
