# OPTIMAL

A mobile workout tracker and AI strength coach. Plain HTML, CSS and JavaScript, with no build step.

**New here, person or AI assistant?** Read [DEVELOPMENT_STATUS.md](DEVELOPMENT_STATUS.md) for where the project stands, [CHANGELOG.md](CHANGELOG.md) for what changed, and [CLAUDE.md](CLAUDE.md) for the rules every change follows.

| File | What it holds |
|---|---|
| `index.html`, `styles.css` | Page shell and the visual system, iPhone safe areas |
| `fonts/` | Mona Sans and its license |
| `pics/` | 3D exercise pictures, movement frames and the muscle map |
| `data.js` | Exercise library, starter splits, sample history |
| `guides.js` | Setup, steps and key cue for each library exercise |
| `art.js` | Picks the picture for each exercise, plays the movement, draws the exercise when the 3D picture cannot load |
| `engine.js` | Reading typed numbers (`readEntry`, `ENTRY_MAX`), records, volume, 1RM estimates, progression suggestions, combining two copies of a workout |
| `plans.js` | Daily readiness check-in and its suggestions, plan limits and checks (`PLAN_LIMITS`, `PLAN_RULES`) |
| `store.js` | Saves on the device, then syncs to the person's Claude account. Each device writes only its own open workout; two finished copies of one workout are combined. `Store.phase()` says where the data is |
| `coach.js`, `markdown.js` | AI coach prompt, reply parsing, safe Markdown rendering |
| `progress.js` | Progress tab and charts |
| `app.js` | The other screens and interaction |
| `DEVELOPMENT_STATUS.md`, `CHANGELOG.md` | Current state, and every completed task |
| `CLAUDE.md`, `docs/WORKFLOW.md` | Rules for working on OPTIMAL, and the owner's workflow for all projects |
| `docs/DESIGN.md` | Design system: colours, type, components, how to add an exercise picture |
| `docs/direction/` | The design direction the app now follows: sources, reasons, mockups |
| `docs/CHATGPT-BRIEF.md` | Short brief for a reviewer without other context |
| `tools/render3d/` | The 3D exercise scenes as code (Blender). Not needed to run the app |
| `netlify.toml` | What Netlify publishes. Not needed to run the app |
| `tests/` | Browser tests with a simulated account and scripted coach replies |

The app is hosted as a claude.ai artifact, which provides the account storage and the coach. Pushing here does not update the hosted app.

To continue the project in a new Claude conversation, paste [docs/BRIEF.md](docs/BRIEF.md). For a full account of the Stage 3 changes, see [docs/STAGE-3-REVIEW-BRIEF.md](docs/STAGE-3-REVIEW-BRIEF.md).

## Run it

There is nothing to install or build. Open `index.html` in a browser, or serve the folder:

```
python3 -m http.server 8000     # then open http://localhost:8000
```

Outside Claude, workouts are saved in that browser only, and the coach and account sync are off. This is a web app, not an iPhone installation package.

`npm run single` puts the whole app into one HTML file that needs nothing beside it (`tools/single.js`):

| File | Holds | For |
|---|---|---|
| `dist/single/index.html`, 11 MB | Everything | The hosted app, and anyone who wants the app as one download |
| `dist/light/index.html`, 0.24 MB | The whole app as readable code: line drawings instead of 3D pictures, no muscle map, the device's font | AI assistants such as Gemini and ChatGPT, which read a file as text |

Opened from disk, workouts are saved in that browser, and there is no coach or sync. To update the hosted app, publish `dist/single/index.html` as the only file of the OPTIMAL artifact. It uses the `db`, `sample` and `user` capabilities.

### Netlify copy

https://optimal-workout.netlify.app is a second copy of the same files, in the Netlify project `optimal-workout`. Its settings ask for a login to the owner's Netlify team on preview versions; whether the main address asks too is not confirmed. It runs outside Claude, so the coach and account sync are off, and its workouts are separate from those in the Claude app.

It is not connected to GitHub, so a push does not update it. To update it, deploy this folder to that project (`netlify deploy --prod --build` with the Netlify CLI, or ask Claude with the Netlify connector). `netlify.toml` copies only the app's files to `dist/`.

## Saving status

| Shown | Means |
|---|---|
| Synced | The account has confirmed every change |
| Syncing… | Saved on the device, being copied to the account |
| Waiting to sync | Saved on the device, no connection |
| Sync failed | Saved on the device, the account refused or dropped the connection. It retries by itself, and Try again now does it at once |
| Saved on device | No account here |
| Not saving | The device is not keeping data and the account does not have the latest changes |

## Stored data

One record per thing: `profile`, `splits`, `rotation`, `favs`, `exercises`, `saved`, `chat`, `active` and `w-<id>` per workout. Stage 3 adds `readiness` (`{days: {"2026-01-31": {sleep, quality, energy, soreness, sore, work}}}`, last 60 days), and optional fields: `profile.limits`, and `no` on a chat message whose plan was turned down. Nothing older was changed or needs converting.

## Plan limits

`PLAN_LIMITS` in `plans.js` sets the most sets, exercises, minutes and sets per muscle by experience, and `PLAN_RULES` the thresholds for repetition and sudden increases. Each person can change the first three in Settings. Going over a limit shows a note with the reason. It never changes or blocks a plan.

## Tests

They need Node 20 or newer. The app itself needs none of this.

```
npm ci                       # installs Playwright, the only development dependency
npm run test:setup           # downloads its Chromium, once (asks for sudo on Linux)
npm test                     # everything, in parallel; fails if any check fails
npm run test:unit            # number entry, readiness and plan rules only, under a second
node tests/run.js stage3     # one group; or one part, such as safety:devices
```

`TEST_JOBS=2 npm test` runs fewer browsers at once. GitHub Actions runs the same commands on every push (`.github/workflows/test.yml`).

- `tests/unit.test.js`: rules without a browser.
- `tests/test.js`: workouts, history, splits, library, coach, offline, layout, exercise pictures and Progress.
- `tests/safety.js`: RIR question, unusual entries, unlogged sets, several devices, older saved data, deleting, reopening mid-workout, repeated exercises.
- `tests/stage3.js`: number entry, saving status and reconnecting, readiness, plan checks, 44 px targets on 320 to 430 px screens, keyboard.
- `tests/stage4.js`: tabs and the workout bar, nothing covering the Log button, two open windows, a write that never answers, changes made on two offline devices.
- `tests/single.js`: the one-file builds opened from disk, and over a slow connection.
- `npm run test:single` runs every browser test on the one-file app instead of the source.
- `tests/audit.js` (`core`, `input`, `edit`, `more`, `sync`, `scale`): prints how edge cases behave. It reports, and does not pass or fail.

The browser tests use a simulated account and scripted coach replies in Chromium. They do not cover Safari on a real iPhone.
