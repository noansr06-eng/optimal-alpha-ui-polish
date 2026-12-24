# OPTIMAL design system

All values are tokens at the top of `styles.css`. Change a token and the whole app follows. Agreed with the owner on 2026-12-24: the simple navigation of Hevy and the finish of Apple Health, without copying either, in the owner's own palette. The Stage 5 look (green, chalk, gold) described in `docs/direction/` is replaced.

## Principles

1. Easy on the eyes first. When simple and striking pull apart, simple wins.
2. One thing to do per screen. Only the main action is taupe.
3. A colour means one thing everywhere.
4. Say it in words, then show the chart.
5. One level of card. Never a card inside a card.
6. Pictures sit on a light tile, so dark equipment and red muscles are clear at any size.

## Colors

The owner's palette: espresso `#604d3c`, taupe `#b8a69b`, mist `#d5d3d5`, slate `#71798e`, steel `#737c8b`, with black. No bright blue. Where a palette colour carries text or a chart, a lighter or darker step of it is used so that it can be read.

| Token | Value | Meaning |
|---|---|---|
| `--bg` `--s1` `--s2` `--s3` | `#100f13` `#1b1a1f` `#29272e` `#38353e` | Page, card, control, pressed or raised control |
| `--ink` `--ink2` `--mute` | `#f4f2f3` `#d5d3d5` `#a5a1ac` | Main, secondary, supporting text |
| `--act` | `#c9b8ad` taupe | The main action, and the icon of the open tab |
| `--link` | `#d3c3b9` | Small actions in text |
| `--pick` | `#d5d3d5` mist | A chosen chip or RIR value |
| `--plot` `--plot-low` | `#a3acc4` `#656c83` slate | Charts: the selected value, the others |
| `--rest` `--rest-low` | `#3c4358` `#262a38` slate | Rest timer |
| `--done` | `#9dbfa5` | A logged set, trained day, improvement |
| `--rec` | `#e3cba9` | Personal records, favorites |
| `--warn` | `#e6bf7a` | Needs a look |
| `--bad` | `#f0978b` | Delete, discard, error |
| `--tile` | `#dddbe0` | Behind every exercise picture |
| `--hot` `--hot2` | `#d9301f` `#d98676` | Main muscle, other muscles worked. Nothing else is red |

Measured contrast: supporting text is 4.7:1 or better on every surface, button text 9.2:1, charts 3:1 or better. Espresso and slate also make the low light behind each tab's title. That is the only gradient, apart from the fade under the floating bar.

## Typography

Mona Sans, one file in `fonts/` (SIL Open Font License). Titles at 106% width, text 100%, numbers 92%. Sizes: 34 weight and reps, 30 screen title, 24 today's workout, 19 section, 16 item, 15 body, 13 to 14 caption, 11 tab labels. Text fields are at least 16px, so iPhones do not zoom in.

## Space, corners, touch

Side margin 20 (16 under 375px). Corners: 11 controls, 14 pictures and buttons, 20 cards, 28 dialogs; chips, the floating bar and messages are round. Everything tappable is at least 44 by 44px; the eight columns of the weekly chart are the exception, narrower but tall.

## Navigation

- **Floating bar** (`#dock`): five tabs, always in the same place. The page scrolls behind it. `--dock` is the height it covers.
- **Open workout** fills the screen and the tabs step aside. The arrow at the top left goes back to the tab it was opened from.
- **Workout bar** (`#mini`): on the other tabs, above the tabs. Shows the workout's name, sets done or rest left, and the time. One tap returns. It has no delete button, so a workout can't be lost by a slip.
- **Tray** (`#rirask`, `#rest`): the reps-left question and the rest timer share the bottom of the workout. After a set, the next Log button scrolls into view above it.

## Components

| Class | Use |
|---|---|
| `.btn`, `.btn.alt` | Main action, other actions |
| `.link` | Small action in text |
| `.chip` | Filter, variation or quick reply |
| `.seg` | Choice between two or three |
| `.card`, `.list` with `.li` | Card, card of rows |
| `.tile`, `.exc` | Exercise picture, its row in the library |
| `.up`, `.fig` | Today's workout and its picture |
| `.say` | The sentence above a chart |
| `.from` | Marks a workout as the coach's suggestion |
| `.pr`, `.tag`, `.note` | Record, label, side information |
| `.sync` | Where the data is. In a workout only the dot is shown while all is well; words return when something needs attention |
| `.ready`, `.meter`, `.check` | Readiness, its level, things to check in a plan |
| `.err` | What is wrong with a typed number, under its box |

## Motion

150 to 300 ms, one easing (`--ease`), and only to show a change: a tab opens, a sheet or question arrives, a set is confirmed, a button is pressed. All of it stops when the phone asks for reduced motion.

## Exercise pictures

Every library exercise has a 3D picture. A drawing stands in when it cannot load. The two are never mixed for one exercise.

- **3D pictures** in `pics/`, for the ids in `PICS` in `art.js`: `<id>.webp` large, `<id>-t.webp` square for lists, `<id>-m.webp` with the 8 or 10 frames of the rep side by side, start to end. One file per movement, because the hosted app may hold at most 512 files. Made with `tools/render3d`. One grey figure, graphite equipment, one light, red for the main muscle.
- **Drawings** of every library exercise, made by `art.js` from one jointed figure, in the same grey, graphite and red. They are the fallback when a picture cannot load, and when the lifter changed the exercise's muscle. A pose in `MOVES` is a function of `t`, 0 at the start of a rep and 1 at the end.

The lifter's own exercises, and ones changed to different equipment, show the symbol of their equipment. Never a similar-looking exercise.

To add a library exercise: a line in `LIBRARY` (`data.js`), steps in `guides.js`, a pose in `MOVES`. To give it a 3D picture: a scene in `tools/render3d/scenes2.py`, a line in `pack.py`, then a line in `PICS`. Choose the camera so the working muscle shows at the start or end of the rep.

The muscle map is `pics/body-base-0.webp` (front) and `pics/body-base-1.webp` (back) with one layer per muscle on top. More sets make its layer stronger.

## Charts

One series, one colour. The selected or latest value is written out above the chart; touching a bar or line changes it. The same numbers are always available as text.
