# OPTIMAL: brief for ChatGPT

Everything needed to review the project without other context. Repository: https://github.com/noansr06-eng/optimal-alpha-ui-polish, branch `claude/epic-hopper-9vyoq8`.

## What OPTIMAL is

A mobile workout tracker with an AI strength coach. Plain HTML, CSS and JavaScript, no build step. Tabs: Home, Exercises, Workout, Progress, Coach. It is hosted as a private claude.ai artifact, which provides accounts, storage and the coach. It is not an installable iPhone app.

## Where the project stands

| Stage | State |
|---|---|
| 1 to 3: logging, saved workouts, sync, readiness check-in, plan checks | Done, in the hosted app |
| 4: dark graphite and orange redesign with drawn exercises | Done, in the hosted app. The owner finds it bland and the drawings weak |
| **5: premium design overhaul** | **Direction proposed, waiting for the owner's approval. Not in the app** |

## What changed in this round

**Added**
- `docs/direction/README.md`: the full proposal. Sources studied, principles, colour, type, navigation, exercise pictures, each screen, order of work.
- `docs/direction/index.html`: the same as a review page, with two exercises you can move through the rep.
- `docs/direction/mockups.html`: the six screens as code. Example data, no app logic.
- `docs/direction/img`, `docs/direction/screens`: six finished 3D exercises (start and end), two moving ones, a front and back muscle map, screen pictures.
- `tools/render3d`: the 3D scenes as code. Human model from MakeHuman (CC0), equipment modelled for this project.
- This brief.

**Changed:** `README.md` and `docs/BRIEF.md` point to the new files.

**Not changed:** every app file, the tests, stored data and the hosted app. The owner asked to review the direction before it is built.

**Bugs fixed:** none this round.

## Look at these pictures

- Today, Workout, Exercises: https://raw.githubusercontent.com/noansr06-eng/optimal-alpha-ui-polish/claude/epic-hopper-9vyoq8/docs/direction/screens/row1.webp
- Exercise page, Progress, Coach: https://raw.githubusercontent.com/noansr06-eng/optimal-alpha-ui-polish/claude/epic-hopper-9vyoq8/docs/direction/screens/row2.webp
- The six exercises: https://raw.githubusercontent.com/noansr06-eng/optimal-alpha-ui-polish/claude/epic-hopper-9vyoq8/docs/direction/screens/exercises.webp

## The proposal in short

- Deep green for training screens, pale chalk for reading. Gold only for the main action. Red only for the working muscle.
- One 3D lifter, camera style and light for every exercise. Exact equipment, grip and movement.
- Mona Sans in three widths: wide for names, normal for text, slightly narrow for numbers.
- The five tabs stay. Home becomes Today. Workout is gold in the centre and shows the running time during a workout.
- The set being done is the largest thing on the workout screen. A logged set turns white.

## Known limits

- 6 of 62 exercises are rendered in 3D. The other 56 are not started.
- Fingers and faces are simple. Muscle edges are soft shapes, not an anatomy atlas.
- No coach has reviewed the exercise form.
- The mockups were checked as pictures at 390 by 844 only. Nothing about them has been tested on an iPhone.
- Hevy was studied from its own published screenshots, not hands-on.

## Useful questions for a reviewer

1. Is anything on the Workout screen slow to read or easy to mis-tap mid-set?
2. Does each exercise picture show correct form and an unmistakable machine?
3. Is a rule in the proposal likely to fail with long exercise names, pounds, or a 320 px screen?
4. What is missing from Today, Progress or Coach?

## Rules for anyone continuing

Do not build until the owner approves. Then follow the "Must keep working" and "After every change" lists in `docs/BRIEF.md`.
