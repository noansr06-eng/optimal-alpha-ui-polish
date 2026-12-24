# Exercise pictures in 3D

Blender scenes written as Python. Not part of the app: the app only gets the finished pictures.

| File | What it does |
|---|---|
| `body.py` | The lifter: shape, skeleton, posing, muscles, shorts and shoes |
| `kit.py` | Equipment parts: frames, pads, stacks, pulleys, cables, plates, dumbbells |
| `scenes.py` | One function per exercise. `t` is 0 at the start of a rep and 1 at the end |
| `look.py` | Materials, light and camera |
| `render.py` | Renders one exercise at one moment |
| `bodymap.py` | Front and back view with one muscle group lit, for Progress and exercise pages |
| `pack.py` | Turns the renders into the files in `pics/` (needs Pillow and numpy) |

```
python3 -m venv v && v/bin/pip install bpy numpy
pip download --no-deps anny==0.6.2 && unzip anny-*.whl -d anny     # MakeHuman body data, CC0
export MH=$PWD/anny/anny/data/mpfb2/
mkdir -p out && v/bin/python render.py cs_row 1 out/cs_row.png 940 48   # name, moment, file, pixels, quality
```

Run it from this folder. A 560 px frame takes about 7 seconds on four processor cores, a large still longer. All 23 exercises and the muscle map take roughly 40 minutes.

The app uses, per exercise: a large still, a square picture for lists, and 8 or 10 frames from start to end. Stills are rendered at 840 or 940 px, frames at 560 px. `PICS` in `art.js` lists the finished ones and how many frames each has. An exercise that is not in that list shows its drawing.

The look since 2026-12-24: one matte grey figure, graphite frames, near-black pads and shorts, white shoes, soft neutral light, red for the main muscle and a paler red for the others. All of it is set in `look.py`. The pictures have no background: the app puts them on the light tile (`--tile` in `styles.css`), so check them on that colour.
