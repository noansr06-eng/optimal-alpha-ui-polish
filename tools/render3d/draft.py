# Quick checks: several scenes in one process. draft.py out_dir res samples name...
import sys;sys.path.insert(0,'.')
import bpy,traceback
import os; out,res,sm=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); TS=[float(x) for x in os.environ.get('TS','0,1').split(',')]
for name in sys.argv[4:]:
    for T in TS:
        try:
            bpy.ops.wm.read_factory_settings(use_empty=True)
            for m in('body','look','kit','scenes','scenes2'): sys.modules.pop(m,None)
            from body import *
            import look,kit,scenes,scenes2
            fn,p,q,side=scenes.ALL[name]; kit.MT=look.mats(); b=Body(); b.only=side if side<0 else 0; b.finish(p,q,kit.MT); c=fn(b,T); look.studio((res,int(res*1.1)),sm,flip=c.get('flip',1)); look.camera(c['cam'],c['at'],c['lens']*.86); look.shoot(f'{out}/{name}-{T:g}.png')
        except Exception: traceback.print_exc(file=sys.stderr); print('ERR',name,T,file=sys.stderr)
