# OPTIMAL: brief for ChatGPT

Everything needed to review the project without other context. Repository: https://github.com/noansr06-eng/optimal-alpha-ui-polish, branch `main`.

For the latest state, read `DEVELOPMENT_STATUS.md`. For every completed task, read `CHANGELOG.md`.

## What OPTIMAL is

A mobile workout tracker with an AI strength coach. Plain HTML, CSS and JavaScript, no build step. Tabs: Today, Exercises, Workout, Progress, Coach. It is hosted as a private claude.ai artifact, which provides accounts, storage and the coach. A second copy without coach or sync is on Netlify, currently with the older design. To try the app, open the HTML file the owner gives you in a browser: it is the whole app in one file. The copy for AI assistants holds code only: line drawings replace the 3D pictures, the muscle map is left out and the font is the device's. Those are not bugs; `preview/optimal-preview.png` shows the real look. Outside Claude it has no coach or sync, and says so. It is not an installable iPhone app.

## Where the project stands

| Stage | State |
|---|---|
| 1 to 3: logging, saved workouts, sync, readiness check-in, plan checks | Done, in the app |
| **4: design and stability** | **Open.** The redesign, bug fixes and all 62 exercise pictures are in the app. The owner has not judged the look yet |

An earlier green and cream look was labelled Stage 5 in this repository. The owner did not open a Stage 5: that work counts as part of Stage 4 and its look has been replaced.

## What changed on 2026-12-24

**Look**
- Dark, in the owner's palette: espresso, taupe, mist, slate and steel with black. Taupe is the main action, slate is charts and rest, red is only a working muscle.
- **Navigation**: a floating bar with the five tabs. An open workout fills the screen; on other tabs a bar above the tabs shows its name, sets or rest left, and time.
- **Today**: today's workout with its picture and Start come first. Sets by muscle are now only on Progress.
- **Exercises**: calm rows grouped by muscle, instead of two columns of large tiles.
- **Workout**: the reps-left question and rest timer share one tray, and the next Log button is always scrolled above it, also at 320 by 568.
- **Progress**: starts with this week in a sentence, then weekly training, muscles, strength, records and history.
- **Coach**: its workouts are marked as suggestions that change nothing until you save or start them.

**Pictures**
- All 62 exercises are in 3D and move: grey figure, graphite equipment, light tile, clear red. 39 of them are new; the other 23 were rendered again. Drawings remain only as the fallback without a connection.

**Fixed** (`store.js`)
- Two open windows no longer overwrite each other.
- A write that never answers no longer holds up the others.
- Splits, favorites, settings, saved workouts, own exercises and check-ins changed on two offline devices are combined instead of the last one winning.

**Not changed:** stored fields, set logging rules, RIR question, unusual-entry checks, unlogged sets, records, coach and plan checks (`engine.js`, `plans.js`, `coach.js`, `data.js`).

## Look at these

- The app's code is in the root of the branch. `docs/DESIGN.md` has the design rules.
- Real screens from the app: https://raw.githubusercontent.com/noansr06-eng/optimal-alpha-ui-polish/main/preview/optimal-preview.png
- All 3D exercises: https://raw.githubusercontent.com/noansr06-eng/optimal-alpha-ui-polish/main/preview/exercises-3d.webp

## Known limits

- No coach has reviewed the exercise form. Fingers and faces are simple.
- Not tested in Safari on a real iPhone, with a real account or real coach replies.
- 3D pictures need a connection the first time they are shown.

## Useful questions for a reviewer

1. Is anything on the Workout screen slow to read or easy to mis-tap mid-set?
2. Does each picture show correct form and an unmistakable machine?
3. Is the working muscle easy to see in every picture?
4. What is missing from Today, Progress or Coach?

## Rules for anyone continuing

Follow the "Must keep working" list in `docs/BRIEF.md` and the steps in `CLAUDE.md`.
