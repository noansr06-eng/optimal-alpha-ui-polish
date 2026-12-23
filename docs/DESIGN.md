# OPTIMAL design system

All values are tokens at the top of `styles.css`. Change a token and the whole app follows. The reasoning and the sources behind it are in `docs/direction/README.md`.

## Principles

1. Reading comes first. Weight, reps and the next action are the largest things on a workout screen.
2. Two surfaces. **Chalk** is for reading and planning. **Green** is the gym: exercise pictures and the workout itself.
3. A colour means one thing everywhere. Gold is only the main action. Red is only a working muscle.
4. The exercise picture is how you recognise an exercise, so it appears wherever an exercise is named in a list.
5. Lists are rows with a line between them, not cards. A tinted panel means something asks for a decision.

## Colour

Both surfaces use the same names (`--ink`, `--mute`, `--s2`…), so every control works on both. The green set applies to the Workout tab, `.stage`, `.focus`, `.wcard` and the RIR question. A logged set goes back to the chalk set.

| Token | Chalk | Green | Meaning |
|---|---|---|---|
| `--bg` | `#eaf0ea` | `#16392f` | Page |
| `--s2` `--s3` | `#d9e3db` `#c4d2c7` | `#2c5c50` `#3a6b5f` | Control, pressed control |
| `--field` | `#f8faf6` | `#16392f` | Text field |
| `--ink` `--ink2` `--mute` | `#11251f` `#2b443b` `#475f56` | `#f4f1e8` `#dbe6de` `#b4ccc1` | Main, secondary, supporting text |
| `--plot` | `#16392f` | `#f4f1e8` | Charts, selected choice |
| `--rec` | `#46359a` | `#cfc0ff` | Personal records only |
| `--warn` | `#6b4a00` | `#ffd68a` | Needs a look |
| `--bad` | `#a8280f` | `#ffbfb4` | Delete, discard, error |

The same on both: `--night` `#0f2a24` tab bar, `--stage` `#1f4a40` behind pictures and the open set, `--bone` `#f4f1e8` logged sets, `--gold` `#f6b93b` main action, `--hot` `#e8351c` main muscle, `--hot2` `#d98f74` other muscles worked, `--rest` `#9bd8ee` rest timer.

## Type

Mona Sans, one file in `fonts/` (SIL Open Font License), in three widths: 118% for titles, 100% for text, 92% for numbers. Sizes: 46 today's workout, 32 screen title, 34 weight and reps, 19 to 21 section and open exercise, 17 item, 15 to 16 body, 13 to 14 caption, 12 tab labels. Text fields are at least 16px, so iPhones do not zoom in.

## Space, corners, touch

Side margin 20 (16 under 375px). Corners: 9 controls, 12 pictures and main buttons, 14 panels, 18 dialogs. Everything tappable is at least 44 by 44px; the eight columns of the weekly chart are the exception, narrower but 148px tall. Under 375px, weight and reps are stacked.

## Components

| Class | Use |
|---|---|
| `.btn`, `.btn.alt` | Main action, other actions |
| `.link` | Small action in text |
| `.chip` | Variation or quick reply. In the library, `.libtop .chip` reads as a tab |
| `.seg` | Choice between two or three |
| `.stage` | Green area for a picture |
| `.list` with `.li` | Rows |
| `.tile`, `.exc` | Exercise picture in a row, in the library |
| `.pr`, `.tag`, `.note` | Record, label, side information |
| `.sync` | Where the data is: a dot and words |
| `.ready`, `.meter`, `.check` | Readiness, its level, things to check in a plan |
| `.err` | What is wrong with a typed number, under its box |
| `.go` | Workout on the tab bar: gold, or white with the running time during a workout |

## Exercise pictures

Two kinds, never mixed for one exercise.

- **3D pictures** in `pics/`, for the ids in `PICS` in `art.js`: `<id>.webp` large, `<id>-t.webp` square for lists, `<id>-0.webp` and up from start to end of the rep. Made with `tools/render3d`.
- **Drawings** for every other library exercise, made by `art.js` from one jointed figure. They are also the fallback when a picture cannot load. A pose in `MOVES` is a function of `t`, 0 at the start of a rep and 1 at the end.

The lifter's own exercises, and ones changed to different equipment, show the symbol of their equipment. Never a similar-looking exercise.

To add a library exercise: a line in `LIBRARY` (`data.js`), steps in `guides.js`, a pose in `MOVES`. To give it a 3D picture: a scene in `tools/render3d/scenes.py`, then a line in `PICS`.

The muscle map is `pics/body-base-0/1` with one layer per muscle on top. More sets make its layer stronger.

## Charts

One series, one colour. The selected or latest value is written out above the chart; touching a bar or line changes it. The same numbers are always available as text.
