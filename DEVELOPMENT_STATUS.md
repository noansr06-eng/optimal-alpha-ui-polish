# OPTIMAL: development status

Where the project stands now. What happened, and when, is in [CHANGELOG.md](CHANGELOG.md). Last updated 2026-12-24.

| | |
|---|---|
| Stage | 5, premium design. Built, tested and in the app. **Waiting for the owner's verdict**, so Stage 6 has not started |
| Version | 0.5.0 |
| Last app change | `69c5c75`, 2026-12-23 |
| Last task | OPTIMAL put on Netlify, 2026-12-24. No app file changed |
| Source of truth | https://github.com/noansr06-eng/optimal-alpha-ui-polish, branch `main` |
| Hosted app | https://claude.ai/artifact/9CbWcM83Tc9cEnE9VkzBEm. Private: only the owner can open it |
| Hosted app matches `main` | Yes. Code, styles and font compared by checksum on 2026-12-24 |
| Netlify copy | https://optimal-workout.netlify.app. Private: needs a login to the owner's Netlify team. No coach or account sync. Updated by hand, last on 2026-12-24 with the same app files as `main` |
| Tests | 405 checks passed, 0 failed, on 2026-12-24 |

## Stages

| Stage | What it was | State |
|---|---|---|
| 1 | Alpha: logging, saved workouts, splits, coach, set logging and data safety | Done |
| 2 | Workout reliability: RIR question, unusual-entry checks, several devices, resume, repeated exercises | Done |
| 3 | Strict number entry, truthful sync status, readiness check-in, plan checks | Done |
| 4 | First full redesign, exercise drawings and guides, Exercises and Progress tabs | Done. Its look was replaced by Stage 5 |
| 5 | Premium design with 3D exercise pictures | Built. Owner's verdict open |

## Not finished

- 39 of 62 exercises still use drawings instead of 3D pictures.
- The owner has not said whether the Stage 5 look is right. Ask before extending it.
- Body measurements do not exist. Whether to add them is undecided.

## Not verified

- Safari on a real iPhone: notch, keyboard over number fields, animation, timer sound.
- A real Claude account and real coach replies. The tests simulate both.
- The live Netlify page behind its login. The same files were tested locally.
- Exercise instructions and pictures have not been reviewed by a certified coach.

## Known issues

- On a 320 by 568 screen, the RIR question and rest timer together cover much of the workout.
- Splits, favorites, settings and check-ins changed on two offline devices: the latest change wins. Only finished workouts are combined.
- Two tabs open on one device share storage and can overwrite each other.
- If an account write never answers, later writes wait behind it. The status changes to "Waiting to sync".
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
| Gold only for the main action, red only for a working muscle | A colour means one thing everywhere. See `docs/DESIGN.md` |

## Next step

The owner logs one real workout on an iPhone and says what is awkward and whether the Stage 5 look is right. If it is, Stage 5 continues with the remaining 39 pictures, starting with the Upper, lower and Full body splits.
