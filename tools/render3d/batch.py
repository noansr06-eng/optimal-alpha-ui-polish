# Final pictures, many in one process: batch.py worker workers. Skips what is done; writes under a temporary name first.
import sys,os;sys.path.insert(0,'.')
import bpy,traceback
w,n=int(sys.argv[1]),int(sys.argv[2])
import scenes,scenes2,re
order=[k.replace('-','_') for k in re.findall(r"'([a-z-]+)':\(",open('pack.py').read())]; order+=[k for k in scenes2.NEW if k not in order]
jobs=[]
for k in order:
    N,D=(10,'a') if k in('cs_row','cable_lateral') else (8,'fr')
    jobs+=[(k,i,f'out/f/{k}-{i}.png',840,40) for i in(0,1)]+[(k,i/(N-1),f'out/{D}/{k}-{i}.png',560,20) for i in range(N)]
jobs=[j for j in jobs if not os.path.exists(j[2])]
for k,T,f,res,sm in jobs[w::n]:
    if os.path.exists(f): continue
    try:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        for m in('body','look','kit','scenes','scenes2'): sys.modules.pop(m,None)
        from body import *
        import look,kit,scenes,scenes2
        fn,p,q,side=scenes.ALL[k]; kit.MT=look.mats(); b=Body(); b.only=side if side<0 else 0; b.finish(p,q,kit.MT); c=fn(b,T); look.studio((res,int(res*1.1)),sm,flip=c.get('flip',1)); sc=bpy.context.scene; sc.render.threads_mode='FIXED'; sc.render.threads=1; look.camera(c['cam'],c['at'],c['lens']*.86); t=f[:-4]+'.part.png'; look.shoot(t); os.replace(t,f); print('ok',f,file=sys.stderr,flush=True)
    except Exception: traceback.print_exc(file=sys.stderr)
print('WORKER DONE',w,file=sys.stderr)
