import sys;sys.path.insert(0,'.')
import bpy,math
bpy.ops.wm.read_factory_settings(use_empty=True)
from body import *
from look import *
# bodymap.py <name> <muscles,comma> : the same body with one muscle group lit, front and back
b=Body(); m=mats(); b.finish([k for k in sys.argv[2].split(',') if k],[],m)
studio(res=(480,795),samples=24,shadow=False)
for i,p in enumerate([(-.9,-4.2,1.25),(.9,4.2,1.25)]): camera(p,(0,0,.9),64); shoot(f'out/bm/{sys.argv[1]}-{i}.png')
