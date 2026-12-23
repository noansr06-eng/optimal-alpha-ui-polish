# Crops, softens and compresses the renders in out/ into ../../pics. out/f: stills <name>-0 and -1, out/a and out/fr: frames, out/bm: body maps.
import sys,os,glob,numpy as np
from PIL import Image,ImageFilter
R='out/'; OUT='../../pics/'
# id: (key pose, thumbnail focus x,y in the crop, zoom)
K={'incline-db':(1,.5,.5,1),'chest-press':(0,.52,.55,1.1),'cable-fly':(0,.5,.5,1.15),'cable-lateral':(1,.40,.55,1.25),'oh-ext':(1,.66,.45,1.3),'pulldown':(1,.42,.55,1.35),'cs-row':(1,.5,.5,1),'pullover':(0,.42,.42,1.3),'rear-fly':(1,.5,.42,1.12),'incline-curl':(1,.5,.5,1),'hack':(1,.5,.5,1),'rdl':(1,.5,.5,1),'leg-ext':(1,.55,.5,1),'seated-curl':(1,.5,.5,1),'stand-calf':(1,.45,.5,1),'bench':(1,.5,.5,1),'squat':(1,.5,.5,1),'db-lateral':(1,.5,.42,1),'cable-curl':(1,.35,.42,1.35),'hammer':(1,.5,.32,1.45),'pushdown':(1,.36,.42,1.35),'db-ohp':(1,.5,.45,1.05),'leg-press':(1,.42,.5,1.1)}
def feather(im,px):
    a=np.asarray(im.getchannel('A')).astype(float)/255; a=np.clip((a-.06)/.94,0,1); h,w=a.shape
    y=np.minimum(np.arange(h),np.arange(h)[::-1])/px; x=np.minimum(np.arange(w),np.arange(w)[::-1])/px; s=lambda t:(lambda t:t*t*(3-2*t))(np.clip(t,0,1)); a*=s(y)[:,None]*s(x)[None]
    im=im.copy(); im.putalpha(Image.fromarray((a*255).round().astype('uint8'))); return im
def bb(im): b=im.getchannel('A').point(lambda v:255 if v>115 else 0).getbbox(); w,h=im.size; return(b[0]/w,b[1]/h,b[2]/w,b[3]/h)
def one(id):
    n=id.replace('-','_'); key,fx,fy,z=K[id]; st=[R+f'f/{n}-{i}.png' for i in(0,1)]; fr=[R+f'a/{n}-{i}.png' for i in range(10)] if id in('cs-row','cable-lateral') else [R+f'fr/{n}-{i}.png' for i in range(8)]
    if not all(map(os.path.exists,st)): return print('wait',id)
    A=[Image.open(f) for f in st]; F=[Image.open(f) for f in fr if os.path.exists(f)]; B=[bb(i) for i in A+F]; p=.05
    b=(max(0,min(q[0] for q in B)-p),max(0,min(q[1] for q in B)-p*.8),min(1,max(q[2] for q in B)+p),min(1,max(q[3] for q in B)+p))
    def cut(im,size): w,h=im.size; c=im.crop(tuple(round(v) for v in(b[0]*w,b[1]*h,b[2]*w,b[3]*h))); c=feather(c,.045*w); c.thumbnail((size,size),Image.LANCZOS); return c
    k=cut(A[key],760); k.save(OUT+id+'.webp',quality=84,alpha_quality=88,method=6)
    # list picture: a square around the lifter
    g=bb(A[key]); w,h=A[key].size; gx=[g[0]*w,g[1]*h,g[2]*w,g[3]*h]; s=max(gx[2]-gx[0],gx[3]-gx[1])*1.08/z; cx=gx[0]+(gx[2]-gx[0])*fx; cy=gx[1]+(gx[3]-gx[1])*fy
    sh=feather(A[key],.03*w); t=sh.crop(tuple(round(v) for v in(cx-s/2,cy-s/2,cx+s/2,cy+s/2))).resize((340,340),Image.LANCZOS); t.save(OUT+id+'-t.webp',quality=80,alpha_quality=85,method=6)
    if len(F)==len(fr):
        for i,im in enumerate(F): cut(im,520).save(OUT+f'{id}-{i}.webp',quality=78,alpha_quality=85,method=6)
    print(id,'frames' if len(F)==len(fr) else 'stills only')
def bodies():
    f=lambda n,i:Image.open(R+f'bm/{n}-{i}.png')
    for i in(0,1):
        if not os.path.exists(R+f'bm/abs-{i}.png'): return print('wait bodies')
        base=f('base',i); B=bb(base); w,h=base.size; box=tuple(round(v) for v in(max(0,B[0]*w-6),max(0,B[1]*h-6),min(w,B[2]*w+6),min(h,B[3]*h+6))); base.crop(box).save(OUT+f'body-base-{i}.webp',quality=84,method=6); b=np.asarray(base).astype(float)
        for m in('chest','back','shoulders','biceps','triceps','quads','hamstrings','glutes','calves','abs'):
            x=np.asarray(f(m,i)).astype(float); d=np.abs(x[...,:3]-b[...,:3]).max(-1); a=np.clip((d-14)/40,0,1)*b[...,3]
            o=Image.fromarray(np.dstack([x[...,:3],a]).round().astype('uint8'),'RGBA'); o.putalpha(o.getchannel('A').filter(ImageFilter.GaussianBlur(.6))); o.crop(box).save(OUT+f'body-{m}-{i}.webp',quality=80,method=6)
    print('bodies')
bodies()
for id in(sys.argv[1:] or K): one(id)
