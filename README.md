# OPTIMAL

A mobile workout tracker and AI strength coach. Plain HTML, CSS and JavaScript, with no build step.

| File | What it holds |
|---|---|
| `index.html`, `styles.css` | Page shell and the dark visual system |
| `data.js` | Exercise library, starter splits, sample history |
| `engine.js` | Records, volume, 1RM estimates, progression suggestions |
| `store.js` | Saves on the device, then syncs to the person's Claude account. Each device writes only its own open workout |
| `coach.js`, `markdown.js` | AI coach prompt, reply parsing, safe Markdown rendering |
| `app.js` | Screens and interaction |
| `tests/` | Browser tests with a simulated account and scripted coach replies |

The app is hosted as a claude.ai artifact, which provides the account storage and the coach. Pushing here does not update the hosted app.

## Tests

They need Node and [Playwright](https://playwright.dev) with Chromium. Parts are independent and can run at the same time.

```
node tests/test.js 1   # workouts, history, splits, library
node tests/test.js 2   # coach, starting over an open workout, offline
node tests/test.js 3   # layout from 320 to 430 px
node tests/safety.js devices   # also: rir odd open upgrade offline delete layout
```

`tests/safety.js` covers the RIR question, unusual entries, unlogged sets, several devices on one account, updating from older saved data, offline logging and deleting.

`tests/audit.js` (`core`, `input`, `edit`, `more`, `sync`, `scale`) prints how edge cases behave today. It reports, and does not pass or fail.
