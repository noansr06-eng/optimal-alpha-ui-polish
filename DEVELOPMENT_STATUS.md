# OPTIMAL: development status

Where the project stands now. What happened, and when, is in [CHANGELOG.md](CHANGELOG.md). Last updated 2026-12-24.

| | |
|---|---|
| Stage | **4, design refinement and quality assurance. Open.** Redesign, bug fixes and all 62 exercise pictures are in the app. The owner has not judged the look yet |
| Version | 0.5.0 |
| Last app change | 2026-12-24, one-file app and lighter pictures |
| Last task | The one-file copy for AI assistants is code only, after Gemini called the earlier one incomplete |
| Source of truth | https://github.com/noansr06-eng/optimal-alpha-ui-polish, branch `main` |
| Hosted app | https://claude.ai/artifact/9CbWcM83Tc9cEnE9VkzBEm. Private: only the owner can open it |
| Hosted app matches `main` | Yes. One file, built with `npm run single`, compared by checksum on 2026-12-24 |
| Netlify copy | https://optimal-workout.netlify.app. No coach or account sync. Updated by hand; **still has the version before this refinement**. Its settings, read on 2026-12-24, ask for a team login only on preview versions, so the main address may be open to anyone who has it. Not confirmed: the page could not be opened from here |
| Tests | `npm test` on 2026-12-24: 506 checks passed, 0 failed. `npm run test:single`: 445 passed, 0 failed |

## Stages

| Stage | What it was | State |
|---|---|---|
| 1 | Alpha: logging, saved workouts, splits, coach, set logging and data safety | Done |
| 2 | Workout reliability: RIR question, unusual-entry checks, several devices, resume, repeated exercises | Done |
| 3 | Strict number entry, truthful sync status, readiness check-in, plan checks | Done |
| 4 | Design and quality: full redesign, exercise drawings, guides and 3D pictures, Exercises and Progress tabs, then the 2026-12-24 refinement | **Open**: the owner's verdict |

The green and cream look of 2026-12-23 was labelled Stage 5 in older entries. The owner did not open a Stage 5. That work counts as part of Stage 4, and its look has been replaced. Do not start a new stage without the owner.

## Not finished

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
| No framework, build step or runtime dependency | Anyone can read and change it. The hosted app is the same code put into one file by `tools/single.js`, so a download is the working app |
| Each device writes only its own open workout | The account has no transactions, so the last write would win |
| Finished workouts are combined, never overwritten | No logged set may be lost |
| Unusable numbers are refused, never guessed | A guessed weight corrupts records and suggestions |
| Readiness and plan checks advise only | The lifter stays in control of the plan |
| An exercise without its own picture shows an equipment symbol | A similar-looking exercise would teach the wrong movement |
| Taupe only for the main action, slate for charts and rest, red only for a working muscle | A colour means one thing everywhere. See `docs/DESIGN.md` |
| Tabs step aside during a workout | The set and its Log button get the room. The bar above the tabs is the way back |

## Next step

The owner logs one real workout on an iPhone and says what is awkward and whether the look is right. What they point out is corrected, pictures included. Their approval finishes Stage 4.
