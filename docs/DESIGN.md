# OPTIMAL design system

All values are tokens at the top of `styles.css`. Change a token and the whole app follows.

## Principles

1. Reading comes first. Weight, reps and the next action are the largest things on a workout screen.
2. One ember button per decision. Everything else is neutral.
3. A colour means one thing everywhere.
4. The exercise picture is how you recognise an exercise, so it appears wherever an exercise is named in a list.

## Colour

| Token | Value | Meaning |
|---|---|---|
| `--bg` `--s1` `--s2` `--s3` | `#101318` `#191d24` `#232931` `#303843` | Page, card, control or picture, raised control |
| `--ink` `--ink2` `--mute` | `#f4f2ee` `#cdd2da` `#9ea6b3` | Main, secondary and supporting text |
| `--ember` | `#ffa05c` | Effort: the main action, what is next, the selected bar in a chart |
| `--hot` | `#ff8f45` | The working muscle in a drawing |
| `--done` | `#74d3a0` | Logged, trained, improved |
| `--rest` family | `#86cdf0` | Rest timer only |
| `--rec` | `#c9b8ff` | Personal records only |
| `--warn` | `#f3cf73` | Needs a look: unlogged sets, two versions of a set, plan notes. Also a favorite's star |
| `--bad` | `#ff98a0` | Delete, discard, error |

Text contrast is 6:1 or better on every surface it is used on.

## Type

Instrument Sans, one file in `fonts/` (SIL Open Font License), so the app needs no font service. Sizes: 34 screen title, 26 to 28 figures, 20 section, 17 item, 15 to 16 body, 13 to 14 caption, 12 tab labels. Weights: 700 titles and figures, 600 names and controls, 400 to 500 text. Numbers use fixed-width figures. Text fields are at least 16px, so iPhones do not zoom in.

## Space, corners, touch

Side margin 16, gap in a group 8 to 12, between sections 32. Corners: 10 to 14 controls and pictures, 20 cards, 26 bottom dialogs. Everything tappable is at least 44 by 44px; the eight columns of the weekly chart are the exception, narrower but 148px tall. Under 375px, weight and reps are stacked to make room.

## Components

| Class | Use |
|---|---|
| `.btn`, `.btn.alt` | Main action, other actions |
| `.link` | Small action in text |
| `.chip` | Filter or variation, scrolls sideways |
| `.seg` | Choice between two or three |
| `.list` with `.li` | Rows in a card |
| `.tile` | Exercise picture in a row |
| `.exc` | Exercise card in the library |
| `.pr`, `.tag`, `.note` | Record, label, side information |
| `.sync` | Where the data is: a dot and words |
| `.ready`, `.meter` | Readiness card and its three-step level |
| `.check` | Things to check in a plan |
| `.err` | What is wrong with a typed number, under its box |

## Exercise pictures

`art.js` draws all of them from one jointed figure and one set of equipment parts, so they match by construction. Limb lengths are fixed and joints are calculated, which is why the same description also gives the moving demonstration. The main muscle is `--hot`; other muscles worked are a paler mix.

To add one: add a line to `LIBRARY` in `data.js`, its steps to `guides.js` and a pose to `MOVES` in `art.js`. A pose is a function of `t`, 0 at the start of a rep and 1 at the end. `STILL` picks the moment shown in lists.

Exercises without a drawing (the lifter's own, or one changed to different equipment) show the symbol of their equipment. Never a similar-looking exercise.

## Charts

One series, one colour. The selected or latest value is written out above the chart; touching a bar or line changes it. The same numbers are always available as text (labels on the bars, the history list under a line).
