# OPTIMAL: brief for ChatGPT

Everything needed to review the project without other context. Repository: https://github.com/noansr06-eng/optimal-alpha-ui-polish, branch `main`.

For the latest state, read `DEVELOPMENT_STATUS.md`. For every completed task, read `CHANGELOG.md`.

## What OPTIMAL is

A mobile workout tracker with an AI strength coach. Plain HTML, CSS and JavaScript, no build step. Tabs: Today, Exercises, Workout, Progress, Coach. It is hosted as a private claude.ai artifact, which provides accounts, storage and the coach. A second, private copy without coach or sync is on Netlify. It is not an installable iPhone app.

## Where the project stands

| Stage | State |
|---|---|
| 1 to 3: logging, saved workouts, sync, readiness check-in, plan checks | Done, in the app |
| 4: dark graphite and orange redesign | Replaced by Stage 5. The owner found it bland |
| **5: premium design** | **In the app. The owner asked to see it there and has not judged it yet** |

## What changed in Stage 5

**Look**
- Two surfaces: deep green for training and pictures, pale chalk for reading. Gold only for the main action. Red only for the working muscle. Cards are gone; lists are rows with lines.
- New typeface, Mona Sans: wide for titles, normal for text, narrower for numbers.
- **Today** (was Home): a green top with the workout name, a large picture of its first exercise and Start. Then the rotation, check-in, exercises, last 7 days, recent workouts.
- **Workout**: green throughout. The open set is the largest thing, with bigger numbers. A logged set turns white. The rest timer is light blue.
- **Exercises**: larger pictures without card frames. Muscles are tabs.
- **Exercise page**: the movement fills the top.
- **Progress**: starts with a 3D front and back body. Each muscle lights up by its sets in the last 7 days.
- **Coach**: same text and controls, workout suggestions on green.
- **Tab bar**: Workout is gold in the centre and shows the running time during a workout.

**Pictures**
- 23 of 62 exercises have 3D pictures with 8 or 10 movement frames, including every exercise in the Standard push, pull, legs plan. The other 39 keep their drawings in the new colours.
- If a picture cannot load, the drawing takes its place.

**Not changed:** logging, RIR question, unusual-entry checks, unlogged sets, saving, sync, records, coach, plan checks and stored data. The files behind them (`engine.js`, `store.js`, `plans.js`, `coach.js`, `data.js`) are untouched.

## Look at these

- The app's code is in the root of the branch. `docs/DESIGN.md` has the design rules.
- Real screens from the app: https://raw.githubusercontent.com/noansr06-eng/optimal-alpha-ui-polish/main/preview/optimal-preview.png
- All 3D exercises: https://raw.githubusercontent.com/noansr06-eng/optimal-alpha-ui-polish/main/preview/exercises-3d.webp

## Known limits

- 39 exercises still have drawings, so a workout can mix two styles.
- No coach has reviewed the exercise form. Fingers and faces are simple.
- Not tested in Safari on a real iPhone, with a real account or real coach replies.
- 3D pictures need a connection the first time they are shown.

## Useful questions for a reviewer

1. Is anything on the Workout screen slow to read or easy to mis-tap mid-set?
2. Does each picture show correct form and an unmistakable machine?
3. Is the mix of 3D pictures and drawings acceptable until the rest are done?
4. What is missing from Today, Progress or Coach?

## Rules for anyone continuing

Follow the "Must keep working" list in `docs/BRIEF.md` and the steps in `CLAUDE.md`.
