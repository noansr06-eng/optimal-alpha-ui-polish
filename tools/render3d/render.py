import sys;sys.path.insert(0,'.')
import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
from body import *; import look,kit,scenes
name=sys.argv[1]; T=float(sys.argv[2]); out=sys.argv[3]; res=int(sys.argv[4]) if len(sys.argv)>4 else 640; sm=int(sys.argv[5]) if len(sys.argv)>5 else 24
fn,p,q,side=scenes.ALL[name]; kit.MT=look.mats(); scenes.MT=kit.MT; b=Body(); b.only=side if name=='cable_lateral' else 0; b.finish(p,q,kit.MT)
import os
c=fn(b,T); look.studio((res,int(res*1.1)),sm,flip=c.get('flip',1)); look.camera(c['cam'],c['at'],c['lens']*.86); look.shoot(out)
