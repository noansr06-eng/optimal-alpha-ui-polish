# OPTIMAL: design direction, for approval

Status: **a proposal**. The app itself has not changed. The screens below are mockups with example data; the exercise pictures in them are real 3D renders made for OPTIMAL. Nothing gets built until this direction is approved.

![Today, Workout and Exercises](screens/row1.webp)
![Exercise page, Progress and Coach](screens/row2.webp)

## The idea in one paragraph

Training screens are deep green, like a gym with the lights set low, so the picture and the numbers stand out. Reading and planning screens are pale chalk. One realistic lifter, in one studio, shows every exercise on exact equipment, with the working muscle in red. Gold always means "tap this". A logged set turns chalk white, so you can see how far you are from arm's length.

## 1. What was studied

Read or looked at directly on 23 December 2026:

| Source | What it is | What was looked at |
|---|---|---|
| [Hevy](https://www.hevyapp.com/), [feature list](https://www.hevyapp.com/features/), [exercise library](https://www.hevyapp.com/features/exercise-library/) | Workout tracker (the "Heavy" you named) | Its own published screenshots of the log, routines, exercise page, filters and search |
| [Muscle & Motion](https://www.muscleandmotion.com/docs/color-coding/) | 3D anatomy app | Its colour code for muscles |
| [Gentler Streak, interview](https://www.sketch.com/blog/gentler-streak/) and [Apple's article](https://developer.apple.com/news/?id=3m0ht22s) | Fitness app, Apple Design Award | How it turns numbers into plain words and mood |
| [Linear, redesign](https://linear.app/now/how-we-redesigned-the-linear-ui) and [refresh](https://linear.app/now/behind-the-latest-design-refresh) | Work software | How it cut visual noise and handled a redesign |
| [Stripe, accessible colour](https://stripe.com/blog/accessible-color-systems) | Payments dashboard | How it built vivid colours that still read |

Not studied, so nothing here is claimed from them: WHOOP, Fitbod, Ladder, Technogym, and Hevy or any other app used hands-on. Mobbin's screen collection needs an account; only its public front page opened.

## 2. What was taken from each, and what was not

| Seen | Used here as |
|---|---|
| Hevy puts last time's weight and reps in the same row as the boxes you fill, and a finished row changes colour | Same information in one row. The set you are on opens larger, with thumb-size buttons, and logged rows turn chalk |
| Hevy uses one picture style from a small list icon to the full exercise page | One lifter, camera style and light for all 62 exercises, at every size |
| Hevy's exercise page is split into Summary, History and How to | How to, Your sets, Notes |
| Muscle & Motion: red for the target muscle, pink for helpers | Red for target, clay for helpers. Red is used for nothing else in the app |
| Gentler Streak finds stats-first apps cold, and says each number in words | "You got 10 last time. Go up to 34 kg." sits above the numbers |
| Linear: the part you work in leads, navigation recedes, fewer icons and dividers | Dark, quiet tab bar. Cards are used only where something is a separate object |
| Linear left navigation alone in its redesign because changing it was an unnecessary risk | The five tabs stay where they are |
| Stripe: small text needs 4.5:1 contrast, and simply darkening a colour makes it muddy | Each colour was picked per surface and measured |

Not taken from Hevy: its white and blue look, its layout, its illustrations or its social features.

## 3. Colour

| Name | Value | Used for |
|---|---|---|
| Night | `#0f2a24` | Tab bar |
| Spruce | `#16392f` | Workout background, own messages |
| Stage | `#1f4a40` | Behind every exercise picture, the open set |
| Raise | `#2c5c50` | Secondary buttons on green |
| Chalk, Chalk 2, Paper | `#eaf0ea` `#d9e3db` `#f8faf6` | Reading screens, dividers and chips, input fields |
| Bone | `#f4f1e8` | Text on green, logged sets |
| Sage, Moss | `#b4ccc1` `#475f56` | Supporting text on green, on chalk |
| **Gold** | `#f6b93b` | The main action, and only that |
| **Muscle red**, clay | `#e8351c` `#d98f74` | Target muscle, helping muscle |
| Rest blue | `#9bd8ee` | Rest timer |
| Record lilac | `#cfc0ff` | Personal records |
| Alert | `#ffb0a3` on green, `#a8280f` on chalk | Errors, delete |

Why green: it is the opposite of red, so the working muscle is the loudest thing in every picture without a glow. The light machine frames stand out on it too. It is also far from the black and electric blue you ruled out.

Measured text contrast: bone on stage 8.8:1, sage on stage 5.8:1, ink on chalk 13.9:1, moss on chalk 6.0:1, gold button text 10.3:1, alerts 5.7:1 or better. Red on green is weak for people who do not see red well, so the muscle name is always written next to it.

## 4. Type

Mona Sans (SIL Open Font License), one 98 KB file. It has a width setting, so one family does three jobs:

- **Wide and heavy** for names: screens, workouts, exercises. This is the voice of the brand.
- **Normal** for everything you read.
- **Slightly narrow and bold** for weights, reps and times, so long values fit a row.

Sizes: 46 today's workout, 34 screen title, 36 the number being edited, 19 to 22 section, 15 to 16 text, 13 to 14 supporting. Nothing under 11.5.

## 5. Navigation

Five tabs, same places: **Today, Exercises, Workout, Progress, Coach**. "Home" becomes "Today".

- Workout is in the centre, gold, and is always one tap away. During a workout it shows the running time instead.
- Settings are behind the person icon on Today.
- From any exercise picture, one tap opens that exercise.
- Finish is always at the top right of a workout, away from the thumb, so it is not hit by accident.

## 6. Exercise pictures

Chosen: **3D models rendered for OPTIMAL**, not stock and not AI-generated images. A generated image can invent a machine that does not exist. A model has to be built, so it can be checked.

![All six sample exercises, start and end](screens/exercises.webp)

- **Lifter:** an open human model from the MakeHuman project (CC0, free for any use), reshaped, dressed and posed here. Limb lengths are fixed and joints are calculated, so arms cannot stretch and hands meet the handle.
- **Equipment:** built from shared parts in metres: steel frames, pads, guide rods, weight stacks, pulleys, cables, plates.
- **Every picture shows:** the exact machine, the grip, the body position, and the target and helping muscles.
- **Movement:** the same scene is rendered along the rep. Two samples: [chest-supported row](img/cs_row-move.webp) and [cable lateral raise](img/cable_lateral-move.webp).
- **Until an exercise is rendered** it keeps a plain equipment symbol. Never a similar machine.

Finished as samples: 6 of 62. Known weak points: fingers and face are simple, muscle edges are soft shapes rather than an anatomy atlas, and no coach has reviewed the form.

The scenes are code, in [`tools/render3d`](../../tools/render3d), so any picture can be corrected and rendered again.

## 7. Screen by screen

| Screen | Layout | Why |
|---|---|---|
| **Today** | Large picture and name of the next workout with one gold button. Week and exercise list below, on chalk | The question on opening the app is "what am I doing today?" |
| **Workout** | All green. The open set is the largest thing: weight, reps, RIR, Log. Logged sets turn chalk. Rest timer sits just above the tabs | Read at arm's length, used with one thumb, between sets |
| **Exercises** | Search, muscle tabs, then large pictures in pairs, grouped by muscle | People recognise a machine by its look before its name |
| **Exercise page** | Half the screen is the movement, with a slider from start to top. Then How to, Your sets, Notes | See it first, read second |
| **Progress** | Front and back body with trained muscles coloured, then one lift at a time with its line and latest value | Shows gaps in training at a glance |
| **Coach** | Conversation on chalk. A proposed workout is a green block with pictures, Review and Start | A plan should look like a workout, not like text |
| **Settings, forms, dialogs** | Plain chalk lists and bottom sheets, no pictures. One gold button per sheet. Delete is never gold | Quiet screens for rare tasks |
| **RIR question, "Is that right?", unlogged sets** | The same questions at the same moments, restyled | These protect the log. Only their look changes |

## 8. How it would be built

1. Colours, type and the shared parts, then Today and Workout. Run all tests.
2. Exercises, exercise page and Progress. Run all tests.
3. Coach, settings, sheets and dialogs. Run all tests.
4. The other 56 exercises, in batches by muscle, each picture checked by eye before it goes in.

The workout engine, saved data, sync, recovery, coach and progress calculations are not touched. The hosted app is updated after each stage only when every test passes.

## What to decide

1. Does green, chalk and gold feel right?
2. Are the 3D pictures at the level you want?
3. Is there anything in a screen you would move or remove?
