# OPTIMAL

A mobile workout tracker and AI strength coach. Plain HTML, CSS and JavaScript, with no build step.

| File | What it holds |
|---|---|
| `index.html`, `styles.css` | Page shell and the dark visual system |
| `fonts/` | Instrument Sans and its license |
| `data.js` | Exercise library, starter splits, sample history |
| `guides.js` | Setup, steps and key cue for each library exercise |
| `art.js` | Exercise drawings, moving demonstrations and the muscle map |
| `engine.js` | Records, volume, 1RM estimates, progression suggestions, combining two copies of a workout |
| `store.js` | Saves on the device, then syncs to the person's Claude account. Each device writes only its own open workout; two finished copies of one workout are combined |
| `coach.js`, `markdown.js` | AI coach prompt, reply parsing, safe Markdown rendering |
| `progress.js` | Progress tab and charts |
| `app.js` | The other screens and interaction |
| `docs/DESIGN.md` | Design system: colours, type, components, how to add an exercise picture |
| `tests/` | Browser tests with a simulated account and scripted coach replies |

The app is hosted as a claude.ai artifact, which provides the account storage and the coach. Pushing here does not update the hosted app.

## Run it

There is nothing to install or build. Open `index.html` in a browser, or serve the folder:

```
python3 -m http.server 8000     # then open http://localhost:8000
```

Outside Claude, workouts are saved in that browser only, and the coach and account sync are off. This is a web app, not an iPhone installation package.

To update the hosted app, publish `index.html`, `styles.css`, `fonts/` and the `.js` files in this folder (not `tests/`, `docs/` or `preview/`) to the OPTIMAL artifact. It uses the `db`, `sample` and `user` capabilities.

## Tests

They need Node and [Playwright](https://playwright.dev) with Chromium. Parts are independent and can run at the same time.

```
node tests/test.js 1   # workouts, history, splits, library
node tests/test.js 2   # coach, starting over an open workout, offline
node tests/test.js 3   # layout from 320 to 430 px (add widths to run some: 3 320,375)
node tests/test.js 4   # exercise pictures and page, library filters, progress
node tests/safety.js devices   # also: combine edits recover blocks rir odd open upgrade offline delete layout
```

`tests/safety.js` covers the RIR question, unusual entries, unlogged sets, several devices on one account, updating from older saved data, offline logging, deleting, reopening in the middle of a workout, and exercises that appear more than once in a workout.

`tests/audit.js` (`core`, `input`, `edit`, `more`, `sync`, `scale`) prints how edge cases behave today. It reports, and does not pass or fail.
