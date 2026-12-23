# OPTIMAL Stage 3: review brief

For anyone reviewing the Stage 3 changes without having seen the project before.

| | |
|---|---|
| Branch | `claude/charming-goldberg-buit28` (since merged into `main`) |
| Before | `361864b` (end of Stage 2, `main` at the time) |
| After | `371cde1` (last code commit; this brief was added afterwards) |
| Size | 19 files, 714 lines added, 128 removed |
| All changes on one page | https://github.com/noansr06-eng/optimal-alpha-ui-polish/compare/361864b...371cde1 |
| As plain text | https://github.com/noansr06-eng/optimal-alpha-ui-polish/compare/361864b...371cde1.diff |

Commits, in order:

1. [`2a42373`](https://github.com/noansr06-eng/optimal-alpha-ui-polish/commit/2a42373) test setup, one test command, automatic testing
2. [`81afb9e`](https://github.com/noansr06-eng/optimal-alpha-ui-polish/commit/81afb9e) number entry and sync
3. [`e03bb58`](https://github.com/noansr06-eng/optimal-alpha-ui-polish/commit/e03bb58) readiness, coach context, plan checks, iPhone layout and design
4. [`371cde1`](https://github.com/noansr06-eng/optimal-alpha-ui-polish/commit/371cde1) README and preview image

## 1. The app in short

OPTIMAL is a mobile workout tracker with an AI strength coach. It is plain HTML, CSS and JavaScript with no framework, no build step and no runtime dependencies. It is hosted as a claude.ai artifact, which provides the account storage and the coach. Outside Claude it still logs workouts, saved in that browser only.

The scripts load as globals in this order: `data.js`, `engine.js`, `plans.js`, `store.js`, `markdown.js`, `coach.js`, `app.js`. Data is written to `localStorage` on every change and then copied to the account, one record per thing. The account has no transactions, so the last write wins; finished workouts carry a version history so two versions can be combined.

Rules for this stage: no rewrite, no removed features, no unnecessary dependencies, old data must keep working, and the user stays in control of their plan.

## 2. Number entry

**Where:** `readEntry` and `ENTRY_MAX` in `engine.js`; `num`, `entryErr`, `shownSet`, `broken`, `brokenList`, `fieldErr` and `entry` in `app.js`.

**Before:** `parseFloat` read as much as it could, so `12abc` became 12, `1e3` became 1000 and `1,350` became 1.35.

**Now:** the whole text must be a number, or it is refused with a reason.

| Typed | Result |
|---|---|
| `62.5`, `62,5`, `.5`, `60.` | Accepted |
| Arabic and Persian digits, and the Arabic decimal mark | Accepted |
| `12abc`, `1e3`, `50lb`, `1..5`, `5/2` | Refused: enter a number |
| `1,350` or `1.350` | Refused: "Is that 1350? Enter the weight as a number without a thousands mark" |
| `62.555` | Refused: at most two decimals |
| `-20` | Refused: can't be negative |
| Reps `8.5` | Refused: whole number |
| Over 3,000 lb, 1,400 kg or 500 reps | Refused, with the limit |

- The message appears under the box, the box is outlined and focused, and screen readers are told. It goes away as soon as the entry is right.
- **A logged set edited to something unusable** used to be saved as 0 (weight) or dropped (reps). It now shows "Needs a fix", the finish screen lists it with a Fix button, and saving waits until it is corrected.
- That check also runs when another workout is started. A workout whose only logged set needs fixing no longer counts as empty.
- The + and − buttons keep quarter plates exact and stop at the limits.
- The existing "Is that right?" question for unlikely but possible values is unchanged.
- Values over the limits in old saved workouts stay editable.

## 3. Saving and sync

**Where:** `phase`, `notify`, `watch`, `retry`, `flush`, `lost` and `connect` in `store.js`; `SYNC`, `syncPill`, `saveNote` and `SHEETS.sync` in `app.js`.

| Shown | Condition |
|---|---|
| Synced | Connected, nothing waiting, nothing being written |
| Syncing… | Changes on their way, or connecting |
| Waiting to sync | Browser is offline, or no answer for 12 seconds |
| Sync failed | The account refused a write or the connection ended |
| Saved on device | No account available |
| Not saving | Device storage fails and the account lacks the latest changes |

The status is worked out from what is pending each time, not stored, so it can't go stale. It is on Home, in the workout header and in Settings. Tapping it opens a page with details and a retry button.

Fixes underneath:

- The app used to say everything was saved to the account while changes were still waiting.
- If the account listener failed, sync stopped until the app was reopened. It now reconnects after 5 seconds, then less often, up to every 2 minutes. It also tries when the browser comes back online or the app is opened again. A counter makes sure callbacks from old connections are ignored.
- One record that could not be written blocked all the others. Now the rest continue, stopping after three failures in a round. Deletions wait if anything failed, because a combined workout must be stored before the copies it replaces are removed.
- `fresh` is cleared after the first load, so a reconnect on a new device can't replace newer local changes with the account's older copy.

Combining two versions of a workout and continuing on another device work as before.

## 4. Readiness check-in

**Where:** `READY`, `readiness`, `suggestChanges` and `applyChanges` in `plans.js`; `checkin`, `readyCard`, `SHEETS.checkin` and `SHEETS.adjust` in `app.js`.

It asks about sleep hours, sleep quality, energy, soreness (and which muscles) and physical work. Every answer is optional, tapping again removes it, and the day can be skipped or cleared.

Points:

| Answer | Points |
|---|---|
| 5 hours of sleep or less | 2 |
| 6 hours of sleep | 1 |
| Poor sleep quality | 1 |
| Low energy / fair energy | 2 / 1 |
| High soreness | 1 |
| Very heavy / heavy physical work | 2 / 1 |

0 is good recovery, 1 or 2 is some fatigue, 3 or more is low recovery.

Suggestions for the next workout in the split:

- Sore muscle (moderate or high): one set less for exercises that mainly train it. If high, also 1 more rep in reserve.
- Exercises that also work a very sore muscle: 1 more rep in reserve.
- Low recovery: 1 more rep in reserve, and one set less on exercises with 3 or more sets.
- Exercises are never removed, sets never go below 1, and effort is never raised.

Each suggestion gives its reason and can be used or left. The result opens in the normal editor before it starts. It applies to that day only: the saved split is not changed, and the workout still moves the rotation on. Nothing is applied automatically, and the normal Start button always works.

These are practical starting rules, not validated scores. The screen says it is a training guide and not medical advice.

## 5. AI coach

**Where:** `COACH_RULES`, `coachContext`, `readyText` and `cleanPlan` in `coach.js`; `wcard`, `planGo`, `planNo` and `fixPlan` in `app.js`.

- The coach now also receives today's check-in, check-ins from the past 7 days, the exercises in the next planned workout, and the plan limits.
- New instructions: use recovery together with the log and goal, treat physical work as fatigue, explain every suggested change, present it as optional, never tell the athlete they must skip a workout, and don't guess how they feel without a check-in. The rule against diagnosing was already there.
- The coach screen says whether today's check-in is used.
- A plan can be turned down with "Not for me", and the coach is told.
- Plans used to be cut silently to 14 exercises and 8 sets each. The caps are now 30 and 10, and going over either one is shown with the plan.

## 6. Plan checks

**Where:** `PLAN_LIMITS`, `PLAN_RULES`, `planLimits` and `reviewPlan` in `plans.js`; `issues` and `issueBox` in `app.js`.

| Experience | Sets | Exercises | Minutes | Sets per muscle |
|---|---|---|---|---|
| Under 1 year | 18 | 7 | 75 | 10 |
| 1 to 3 years, or not given | 22 | 8 | 90 | 12 |
| 3 to 5 years | 25 | 9 | 105 | 14 |
| Over 5 years | 28 | 10 | 120 | 16 |

It also points out:

- the same exercise more than once
- more than 4 exercises for one muscle
- at least 1.5 times and 6 sets more than the average of recent workouts (needs 3 real workouts in 28 days)
- the same jump for one muscle's weekly sets
- 6 or more workouts in the last 7 days
- more than 75% of the set limit on a low recovery day

Sample history is never counted. The note appears on coach plans and in the workout editor. It never changes or blocks a plan. Starting a coach plan that has notes asks once, with "Start anyway" as a choice. Sets, exercises and minutes can be changed in Settings.

The app does not check the goal or equipment itself. Those go to the coach only.

## 7. Design and iPhone

**Where:** `styles.css`, `index.html`, and `fit` in `app.js`.

- **Home:** readiness card, save status, working sets by muscle, and matching cards for lists.
- **Workout:** every exercise is a card, with errors under the box.
- **Coach:** plan notes above the exercise list, and a line saying what the answer uses.
- **Summaries:** the finish screen lists each exercise with its sets and records. Past workouts use the same cards.
- **Navigation:** the current tab is highlighted.
- **Shared rules:** one corner radius for cards, one for buttons, one hairline edge. The dark and blue colors are unchanged.
- **Safe areas:** padding for the notch and home bar.
- **Keyboard:** `fit` resizes the app to the visible area, hides the tab bar and rest timer while typing, and scrolls the box into view.
- **Touch targets:** at least 44 px on the screens tested. Below 375 px wide, weight and reps are stacked to make room.

## 8. Stored data

Nothing older was renamed or converted. Added:

- `readiness`: check-ins by day, last 60 kept
- `profile.limits`: the person's own plan limits
- `no` on a chat message whose plan was turned down
- `adj` on a coach plan that had to be changed

A workout, open session, custom exercise, favorite and edited split made in the Stage 2 code were opened in Stage 3 and then in Stage 2 again, and were identical each time. That was a one-time check and is not in the test suite.

## 9. Files

| File | Change |
|---|---|
| `plans.js` | New. Readiness and plan rules |
| `app.js` | Screens, entry checks, keyboard handling |
| `engine.js` | `readEntry`; the first-time tip uses the real target |
| `store.js` | Sync status, reconnecting, write order |
| `coach.js` | Coach instructions, context, plan cleanup |
| `styles.css`, `index.html` | Design, safe areas, loads `plans.js` |
| `package.json`, `package-lock.json` | New. Test commands; Playwright is the only development dependency |
| `.github/workflows/test.yml` | New. Runs every test on each push |
| `tests/run.js` | New. Runs everything in parallel and fails if any part fails |
| `tests/unit.test.js` | New. 18 checks without a browser |
| `tests/stage3.js` | New. 102 browser checks |
| `tests/lib.js` | Simulated slow, refused and dropped connections |
| `tests/test.js` | Now exits with an error when a check fails; one check reads the message at the box |
| `tests/safety.js` | One check reads the message at the box |
| `tests/audit.js` | Report-only script updated for the new limits |
| `README.md`, `preview/optimal-preview.png` | Documentation and preview |

No files were deleted.

## 10. Tests

364 checks passed and 0 failed on `371cde1`, both locally and on GitHub Actions: the 244 from before and 120 new ones.

```
npm ci
npm run test:setup
npm test
```

**Not tested**

- Safari on a real iPhone. Screen sizes and the keyboard were simulated in Chromium.
- Real coach answers. Replies in the tests are scripted, so they show what the coach is told, not how well it follows it.
- A real Claude account. Storage in the tests is simulated.

The hosted app had not been updated with Stage 3 when this was written.

## 11. Known limits

- Splits, favorites, custom exercises, settings and check-ins changed on two offline devices: the latest change wins. Only finished workouts are combined.
- Two tabs open on one device share storage and can overwrite each other.
- If an account write never answers, later writes wait behind it. The status changes to "Waiting to sync", but nothing cancels the write.
- `cleanPlan` still corrects some coach values without a note: reps, rest and reps in reserve outside their range, and values that aren't numbers, such as `"3-4"` sets, which become a default.
- "Repeated work" is judged by muscle only, because the library has no movement patterns.
- Workouts can't be renamed or given another date after they start.

## 12. Where a review helps most

1. **`store.js`, `flush`, `merge` and `connect`:** can any order of offline edits, reconnects and refused writes lose data or show Synced too early?
2. **`app.js`, `broken`, `logged`, `shownSet` and `build`:** can a logged set still be dropped or saved with the wrong number?
3. **`plans.js`:** are the points, limits and suggestions reasonable for beginners and experienced lifters?
4. **`coach.js`, `COACH_RULES`:** are the recovery and limit instructions clear and safe?
5. **`app.js`, `fit`:** will it behave with the real iOS Safari keyboard, also inside an embedded page?
6. **`styles.css`:** contrast, readability and anything that looks inconsistent.

When reporting a problem, please name the file and function, the steps that cause it, and whether it was seen running or found by reading the code.
