# OPTIMAL: development status

Where the project stands now. What happened, and when, is in [CHANGELOG.md](CHANGELOG.md). Last updated 2026-12-24.

| | |
|---|---|
| Stage | **4, design refinement and quality assurance. Open.** Redesign and bug fixes are in the app. 39 exercise pictures are still to be made, and the owner has not judged the look yet |
| Version | 0.5.0 |
| Last app change | 2026-12-24, Stage 4 refinement |
| Last task | Stage 4 refinement: new design, navigation, pictures in a new look, sync fixes |
| Source of truth | https://github.com/noansr06-eng/optimal-alpha-ui-polish, branch `main` |
| Hosted app | https://claude.ai/artifact/9CbWcM83Tc9cEnE9VkzBEm. Private: only the owner can open it |
| Hosted app matches `main` | Yes. Code, styles and font compared by checksum on 2026-12-24 |
| Netlify copy | https://optimal-workout.netlify.app. Private: needs a login to the owner's Netlify team. No coach or account sync. Updated by hand; still has the version before this refinement |
| Tests | Full run pending until the new pictures are in |

## Stages

| Stage | What it was | State |
|---|---|---|
| 1 | Alpha: logging, saved workouts, splits, coach, set logging and data safety | Done |
| 2 | Workout reliability: RIR question, unusual-entry checks, several devices, resume, repeated exercises | Done |
| 3 | Strict number entry, truthful sync status, readiness check-in, plan checks | Done |
| 4 | Design and quality: full redesign, exercise drawings, guides and 3D pictures, Exercises and Progress tabs, then the 2026-12-24 refinement | **Open**: 39 pictures and the owner's verdict |

The green and cream look of 2026-12-23 was labelled Stage 5 in older entries. The owner did not open a Stage 5. That work counts as part of Stage 4, and its look has been replaced. Do not start a new stage without the owner.

## Not finished

- 39 of 62 exercises use drawings instead of 3D pictures. The drawings have the same colours.
- The owner has not seen the new look on a phone yet. Ask before extending it.
- Body measurements do not exist. Whether to add them is undecided.

## Not verified

- Safari on a real iPhone: notch, keyboard over number fields, animation, timer sound.
- A real Claude account and real coach replies. The tests simulate both.
- The live Netlify page behind its login. The same files were tested locally.
- Exercise instructions and pictures have not been reviewed by a certified coach.

## Known issues

- The same setting, or the same day of the same split, changed on two offline devices: the newest change to it wins. Everything else is kept from both.
- The Netlify copy does not update when `main` does, and its workouts are separate from those in the Claude app.
- 3D pictures need a connection the first time. Without one, the drawing is shown.

## Decisions to keep

| Decision | Why |
|---|---|
| No framework, build step or runtime dependency | The hosted app is the same files as the repository |
| Each device writes only its own open workout | The account has no transactions, so the last write would win |
| Finished workouts are combined, never overwritten | No logged set may be lost |
| Unusable numbers are refused, never guessed | A guessed weight corrupts records and suggestions |
| Readiness and plan checks advise only | The lifter stays in control of the plan |
| An exercise without its own picture shows an equipment symbol | A similar-looking exercise would teach the wrong movement |
| Taupe only for the main action, slate for charts and rest, red only for a working muscle | A colour means one thing everywhere. See `docs/DESIGN.md` |
| Tabs step aside during a workout | The set and its Log button get the room. The bar above the tabs is the way back |

## Next step

The owner logs one real workout on an iPhone and says what is awkward and whether the look is right. Then the remaining 39 pictures are made, starting with the Upper, lower and Full body splits. That finishes Stage 4.
