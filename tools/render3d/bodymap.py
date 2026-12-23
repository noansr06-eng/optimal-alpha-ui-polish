import sys;sys.path.insert(0,'.')
import bpy,math
from mathutils import Vector as V
bpy.ops.wm.read_factory_settings(use_empty=True)
from body import *
from look import *
b=Body(); m=mats(); which=sys.argv[1].split(',') ; b.finish(which,sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2] else [],m)
studio(res=(640,1060),samples=40,shadow=False)
for i,p in enumerate([(-.9,-4.2,1.25),(.9,4.2,1.25)]): camera(p,(0,0,.9),64); shoot(f'out/body-{i}.png')
