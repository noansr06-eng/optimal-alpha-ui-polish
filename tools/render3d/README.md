# Exercise pictures in 3D

Blender scenes written as Python. Not part of the app: the app only gets the finished pictures.

| File | What it does |
|---|---|
| `body.py` | The lifter: shape, skeleton, posing, muscles, shorts and shoes |
| `kit.py` | Equipment parts: frames, pads, stacks, pulleys, cables, plates, dumbbells |
| `scenes.py` | One function per exercise. `t` is 0 at the start of a rep and 1 at the end |
| `look.py` | Materials, light and camera |
| `render.py` | Renders one exercise at one moment |
| `bodymap.py` | Front and back view for Progress |

```
python3 -m venv v && v/bin/pip install bpy numpy
pip download --no-deps anny==0.6.2 && unzip anny-*.whl -d anny     # MakeHuman body data, CC0
export MH=$PWD/anny/anny/data/mpfb2/
mkdir -p out && v/bin/python render.py cs_row 1 out/cs_row.png 940 48   # name, moment, file, pixels, quality
```

Run it from this folder. One picture takes about 40 seconds on four processor cores.
