# The second half of the library. Same rules as scenes.py: t is 0 at the start of a rep and 1 at the end.
from scenes import *
from scenes import stand,flatbench,tower
fx=V((1,0,0)); X=lambda x,y,z:V((x,y,z))
def smooth(t): return t*t*(3-2*t)
def cols(a,b,c=None): return Matrix((V(a),V(b),V(c) if c else V(a).cross(V(b)))).transposed()
def put(b,Sw,lean,arch=0,**k):
    """Pose the torso so that the middle of the shoulders is at Sw. Returns the hip centre."""
    b.torso((0,0,1),lean,arch,**k); m=(b.J('upperarm_l')+b.J('upperarm_r'))/2; h=V(Sw)-m+V((0,0,1)); b.torso(h,lean,arch,**k); return h
def armE(b,sd,E,g,bar,f,**k):
    """Arm with the elbow near E."""
    S=b.J('upperarm_'+sd); W=V(g)-V(f).normalized()*.082; b.arm(sd,g,bar,f,V(E)-(S+W)/2,**k)
def palmarm(b,sd,g,f,palm,pole,curl):
    f=V(f).normalized(); p=V(palm); p=(p-f*p.dot(f)).normalized(); b.arm(sd,g,p.cross(f) if sd=='l' else f.cross(p),f,pole,curl=curl)
def arc(a,c,t,h):
    """Point t of the way along the circle through a and c (seen from the side), with its pivot h behind the middle."""
    a,c=V(a),V(c); y0,z0,y1,z1=a.y,a.z,c.y,c.z; d=V((0,y1-y0,z1-z0)); m=V((0,(y0+y1)/2,(z0+z1)/2)); n=V((0,d.z,-d.y)).normalized(); n=n if n.y>0 else -n; P=m+n*h
    r0,r1=V((0,y0,z0))-P,V((0,y1,z1))-P; a0=math.atan2(r0.z,r0.y); a1=math.atan2(r1.z,r1.y); a1=a1-2*math.pi if a1-a0>math.pi else a1+2*math.pi if a1-a0<-math.pi else a1; q=lerp(a0,a1,t); return V((lerp(a.x,c.x,t),P.y+r0.length*math.cos(q),P.z+r0.length*math.sin(q))),P
def base(y0,y1,w=.30,w2=None):
    beam((0,y0,.05),(0,y1,.05),.08,.07); beam((-w,y0,.045),(w,y0,.045),.08,.06); w=w2 or w; beam((-w,y1,.045),(w,y1,.045),.08,.06)
def sidegrips(b,q,seat):
    def f(sd,x):
        b.shoulder(sd,0,0); g=V((x*q[0],q[1],q[2])); cyl(g+V((0,-.065,0)),g+V((0,.065,0)),.017,'rubber'); tube([g+V((0,.06,0)),g+V((0,.10,-.02)),(x*.20,g.y+.10,seat)],.013,'steel',.03); b.arm(sd,g,(0,-1,0),(x*.02,-.25,-1),(x*.35,1,.1))
    mir(f)
def kneel(b,w,ky,kz=.055):
    mir(lambda sd,x:b.leg(sd,(x*w,ky+.425,kz+.035),pole=(0,-1,-1),foot=(0,1,-.12),up=(0,-.12,-1)))
def smithframe(y,z,post=.14):
    """Bar on two guide rods."""
    for s in(1,-1):
        cyl((s*.63,y,.08),(s*.63,y,2.12),.017,'steel'); beam((s*.63,y+post,.05),(s*.63,y+post,2.16),.06,.08); beam((s*.63,y-.62,.045),(s*.63,y+.55,.045),.07,.06); beam((s*.63,y+post,2.14),(s*.63,y-.05,2.14),.06,.05); beam((s*.63,y+post,.12),(s*.63,y-.05,.12),.05,.04)
        box((s*.63,y,z),(.07,.075,.13),'dark',bev=.014); cyl((s*.66,y,z),(s*.98,y,z),.025,'steel'); plate((s*.73,y,z),(1,0,0),.225,.05)
    beam((-.63,y+post,2.14),(.63,y+post,2.14),.06,.06); beam((-.63,y+post,.30),(.63,y+post,.30),.05,.05); cyl((-.62,y,z),(.62,y,z),.0155,'steel')
def incbench(A=32,seatA=9):
    ux=V((0,math.cos(rad(A)),math.sin(rad(A)))); n=V((0,-math.sin(rad(A)),math.cos(rad(A)))); seat=V((0,-.12,.44)); hinge=V((0,.10,.45)); c=hinge+ux*.40
    pad(c,(.29,.86,.075),(A,0,0)); pad(seat-V((0,0,.01)),(.31,.34,.075),(seatA,0,0)); beam((0,-.42,.05),(0,.72,.05),.07,.06); beam((0,-.2,.07),(0,-.02,.38),.06,.06); beam((0,.42,.07),c-n*.05+ux*.05,.055,.05,'steel'); beam((0,-.25,.37),(0,.14,.38),.06,.05); beam(hinge-n*.05-ux*.05,hinge-n*.05+ux*.72,.055,.03)
    beam((-.27,-.42,.045),(.27,-.42,.045),.06,.05); beam((-.33,.72,.045),(.33,.72,.045),.06,.05)
def ezbar(c,w,pl=((.14,.04),)):
    """EZ-bar along x. w: the direction its bends go."""
    c,w=V(c),V(w).normalized(); P=lambda x,o:c+fx*x+w*o; tube([P(-.62,0),P(-.285,0),P(-.235,.022),P(-.125,-.022),P(-.06,.012),P(.06,.012),P(.125,-.022),P(.235,.022),P(.285,0),P(.62,0)],.0142,'steel',.02)
    for s in(1,-1):
        cyl(c+fx*s*.36,c+fx*s*.62,.022,'steel'); cyl(c+fx*s*.35,c+fx*s*.372,.034,'steel'); x=.378
        for r,t in pl: plate(c+fx*s*(x+t/2),(1,0,0),r,t); x+=t+.004
        cyl(c+fx*s*x,c+fx*s*(x+.03),.032,'dark')
def ropeends(g,e,r=.0125): d=(V(e)-V(g)).normalized(); tube([V(g)-d*.085,V(g)+d*.07,V(e)],r,'rubber',.05); cyl(V(g)-d*.085,V(g)-d*.115,.022,'rubber')

def db_bench(b,t):
    flatbench(); b.torso((0,-.20,.565),-90,arch=-5); b.head(-84)
    def f(sd,x):
        b.shoulder(sd,-4,-6); b.leg(sd,(x*.30,-.52,.10),pole=(x*.35,-.6,1),foot=(x*.25,-1,0)); S=b.J('upperarm_'+sd); g=V((x*lerp(.43,.24,t),S.y+lerp(-.12,-.03,t),S.z+lerp(.12,.555,t))); b.arm(sd,g,(-x,.16,0),(x*.02,.03,1),(x*1,-.5,-.9)); dumbbell(g,(1,-.16*x,0))
    mir(f); return dict(cam=(-2.8,-2.9,1.7),at=(0,.02,.62),lens=62)
def incline_smith(b,t):
    incbench(); b.torso((0,.03,.575),-58,arch=-3); b.head(-42); Y=b.J('upperarm_l').y-.09; Z=b.J('upperarm_l').z+lerp(.145,.55,t)
    def f(sd,x):
        b.shoulder(sd,-4,-6); b.leg(sd,(x*.30,-.50,.10),pole=(x*.35,-1,.5),foot=(x*.25,-1,0)); b.arm(sd,V((x*.36,Y,Z)),(-x,0,0),(x*.02,.02,1),(x*1,-.42,-1.1))
    mir(f); smithframe(Y,Z,.42); return dict(cam=(-2.9,-3.3,1.75),at=(0,.02,.98),lens=48)
def incline_machine(b,t):
    A=34; pad((0,-.04,.46),(.36,.40,.09),(8,0,0)); u=V((0,math.sin(rad(A)),math.cos(rad(A)))); n=V((0,-math.cos(rad(A)),math.sin(rad(A)))); hip=V((0,.03,.60)); c=hip-n*.135+u*.34; pad(c,(.32,.76,.085),R=cols(fx,u)); base(-.38,.98); beam((0,-.04,.07),(0,-.04,.42),.08,.08); beam((0,.62,.07),c-n*.06+u*.12,.07,.06)
    b.torso(hip,-A,arch=-2); b.head(-A+18); P=None
    def f(sd,x):
        nonlocal P
        b.shoulder(sd,-3,lerp(-8,8,t)); b.leg(sd,(x*.24,-.50,.10),pole=(x*.2,-1,1.0),foot=(x*.2,-1,0)); S=b.J('upperarm_'+sd); d=V((0,-.62,.78)); g,P=arc(S+V((x*.21,-.10,.10)),S+V((x*.13,0,0))+d*.545,t,.72); q=V((x*.47,g.y,g.z)); p=V((x*.47,P.y,P.z)); k=(q-p).normalized()
        cyl(p-fx*.04,p+fx*.04,.05,'dark'); beam(p,q+k*.05,.045,.06,up=(0,1,0)); cyl(V((x*.48,g.y,g.z)),V((g.x-x*.075,g.y,g.z)),.018,'rubber'); b.arm(sd,g,(-x,0,0),(x*.03,-.62,.78),(x*1,.05,-.8))
        pk=p+k*.30; cyl(pk,pk+fx*x*.2,.024,'steel'); plate(pk+fx*x*.07,(1,0,0),.20,.045)
    mir(f); beam((-.47,P.y,P.z),(.47,P.y,P.z),.06,.06); 
    for s in(1,-1): beam((s*.13,.98,.05),(s*.13,P.y,P.z),.055,.07)
    return dict(cam=(-3.2,-2.7,1.75),at=(0,.18,.90),lens=54)
def uprightseat(A=8):
    pad((0,.0,.44),(.34,.42,.085)); pad((0,.27,.86),(.30,.08,.78),(-A,0,0)); beam((0,.0,.07),(0,.0,.40),.07,.07); beam((0,.44,.07),(0,.31,.72),.055,.05)
def pec_deck(b,t):
    uprightseat(); base(-.34,.80); tower(.72,h=1.6); beam((0,.55,.07),(0,.55,1.62),.07,.08); beam((0,.60,1.62),(0,-.02,1.62),.09,.07); cyl((0,.0,1.56),(0,.0,1.68),.06,'dark'); b.torso((0,.09,.575),-8,arch=-1); b.head(-3); P=V((0,.0,1.62))
    def f(sd,x):
        b.shoulder(sd,0,lerp(-10,14,t)); b.leg(sd,(x*.24,-.42,.10),pole=(x*.2,-1,1.2),foot=(x*.2,-1,0)); S=b.J('upperarm_'+sd); a=rad(lerp(4,86,t)); d=V((x*math.cos(a),-math.sin(a),-.02)).normalized(); m=V((-x*math.sin(a),-math.cos(a),0)); E=S+d*.275; g=E+V((0,0,.325))+m*.02; f_=V((0,0,1)); bar=m.cross(f_) if sd=='l' else f_.cross(m)
        armE(b,sd,E,g,bar,f_); c=E+V((0,0,.13))+m*.082; R=cols(m,V((0,0,1)).cross(m),V((0,0,1))); pad(c,(.07,.15,.32),R=R); q=c+m*.045; beam(V((q.x,q.y,c.z-.05)),V((q.x,q.y,1.62)),.04,.04); beam(P,V((q.x,q.y,1.62)),.055,.045); cyl(g-bar*.05,g+bar*.05,.016,'rubber')
    mir(f); return dict(cam=(-2.1,-3.5,1.75),at=(0,.08,.92),lens=54)
def dip(b,t):
    Z=1.24; h=put(b,(0,lerp(-.13,-.03,t),Z+lerp(.25,.555,t)),lerp(32,16,t),arch=3); b.head(lerp(16,8,t)); h=(b.J('thigh_l')+b.J('thigh_r'))/2
    def f(sd,x):
        b.shoulder(sd,lerp(8,-3,t),lerp(-8,0,t)); beam((x*.29,.50,.05),(x*.29,.50,Z),.055,.07); cyl((x*.29,-.26,Z),(x*.29,.52,Z),.021,'steel'); cyl((x*.29,-.10,Z),(x*.29,.10,Z),.0245,'rubber'); beam((x*.36,-.42,.045),(x*.36,.62,.045),.07,.06); beam((x*.29,.50,.70),(x*.29,.18,Z-.02),.04,.04)
        b.leg(sd,h+V((x*.075,.34,-.70)),pole=(x*.1,-1,.1),foot=(0,-.35,-1),up=(0,-1,.4)); b.arm(sd,(x*.29,0,Z),(0,-1,0),(-x*.02,0,-1),(x*.45,1,.05))
    mir(f); beam((-.36,.50,.045),(.36,.50,.045),.07,.06); beam((-.29,.50,.70),(.29,.50,.70),.05,.06); return dict(cam=(-3.0,-2.8,1.75),at=(0,.05,1.05),lens=52)
def push_up(b,t):
    Ay=.80; az=.155; L=1.36; zt=.72; zb=.31; z=lerp(zb,zt,t); th=math.asin((z-az)/L); t0=math.asin((zt-az)/L); hy=Ay-L*math.cos(t0)+.03; u=V((0,-math.cos(th),math.sin(th))); hip=V((0,Ay,az))+u*.884; b.torso(hip,90-math.degrees(th),arch=1); b.head(math.degrees(math.pi/2-th)-14)
    def f(sd,x):
        b.shoulder(sd,0,lerp(-10,10,t)); b.leg(sd,(x*.10,Ay,az),pole=(0,-.3,-1),foot=(0,-.16,-1),up=(0,-1,.1)); k='ball_'+sd; b.setm(k,Matrix.Translation(b.J(k))@b.rest[k].to_3x3().to_4x4())
        g=V((x*.27,hy,.15)); cyl(g+V((0,.085,0)),g-V((0,.085,0)),.018,'rubber'); tube([g+V((0,-.13,-.145)),g+V((0,-.085,0)),g+V((0,.085,0)),g+V((0,.13,-.145))],.014,'steel',.04)
        for s in(1,-1): beam(g+V((-.06,s*.13,-.14)),g+V((.06,s*.13,-.14)),.03,.022,'dark')
        b.arm(sd,g,(0,-1,0),(0,0,-1),(x*.75,.75,.1))
    mir(f); return dict(cam=(-3.1,-2.5,.85),at=(0,.02,.38),lens=56)
def rig(Z=2.24,y=0):
    for s in(1,-1): beam((s*.66,y+.05,.05),(s*.66,y+.05,Z+.06),.07,.07); beam((s*.66,y-.55,.045),(s*.66,y+.60,.045),.08,.06); beam((s*.66,y+.52,.07),(s*.66,y+.08,.75),.05,.05); box((s*.66,y,Z),(.09,.09,.09),'dark',bev=.012)
    beam((-.66,y+.56,.045),(.66,y+.56,.045),.07,.06); cyl((-.66,y,Z),(.66,y,Z),.0165,'steel')
def pull_up(b,t):
    Z=2.24; rig(Z); put(b,(0,lerp(.03,.17,t),Z-lerp(.575,.13,t)),lerp(-2,-14,t),arch=6); b.head(lerp(-14,-16,t)); h=(b.J('thigh_l')+b.J('thigh_r'))/2
    def f(sd,x):
        b.shoulder(sd,lerp(16,-6,t),-4); b.leg(sd,h+V((x*.075,.27,-.76)),pole=(x*.1,-1,.1),foot=(0,-.4,-1),up=(0,-1,.3)); b.arm(sd,(x*.38,0,Z),(-x,0,0),(-x*.05,lerp(-.05,-.2,t),1),(x*1,-.30,-.9))
    mir(f); return dict(cam=(-2.5,3.5,1.9),at=(0,.02,1.24),lens=47,flip=-1)
def pdmachine():
    y=-.78
    for s in(1,-1): beam((s*.20,y,.05),(s*.20,y,2.22),.05,.08)
    beam((-.24,y,2.22),(.24,y,2.22),.08,.06); beam((0,y,2.25),(0,.02,2.25),.07,.07); beam((-.33,y,.04),(.33,y,.04),.09,.06); beam((0,y,.04),(0,.36,.04),.08,.06); beam((-.28,.36,.04),(.28,.36,.04),.08,.06); stack((0,y,0),(0,1,0),used=7,h=2.15); pulley((0,-.05,2.17),(1,0,0),.06); pulley((0,y+.05,2.17),(1,0,0),.06)
    pad((0,.10,.50),(.34,.36,.08)); beam((0,.10,.06),(0,.10,.46),.07,.07); beam((0,-.28,.06),(0,-.28,.74),.06,.06); roller((-.27,-.22,.745),(-.05,-.22,.745),.062); roller((.05,-.22,.745),(.27,-.22,.745),.062); cable([(0,-.05,2.23),(0,y+.05,2.23)])
def neutral_pulldown(b,t):
    pdmachine(); b.torso((0,.12,.635),lerp(-4,-16,t),arch=6); b.head(lerp(-20,-12,t))
    def f(sd,x):
        b.shoulder(sd,lerp(16,-5,t),lerp(6,-6,t)); b.leg(sd,(x*.16,-.40,.10),pole=(x*.1,-1,1.2),foot=(x*.1,-1,0)); S=b.J('upperarm_'+sd); g=V((x*.075,S.y-lerp(.17,.26,t),S.z+lerp(.53,.03,t))); b.g=g; b.arm(sd,g,(0,-1,0),(0,lerp(-.1,.05,t),1),(x*.55,lerp(-1,.1,t),lerp(-.3,-1,t))); cyl(g-V((0,.075,0)),g+V((0,.075,0)),.017,'rubber')
    mir(f); g=b.g; e=V((0,g.y,g.z+.15))
    for x in(1,-1):
        for s in(1,-1): tube([(x*.075,g.y+s*.075,g.z),(x*.075,g.y+s*.09,g.z+.01),e],.007,'steel',.015)
    torus(e+V((0,0,.012)),(1,0,0),.014,.005,'steel'); cable([e+V((0,0,.025)),(0,g.y,2.17)] if abs(g.y+.05)<.02 else [e+V((0,0,.025)),(0,-.05-.0,2.12)]); return dict(cam=(-2.9,2.75,1.95),at=(0,-.22,1.12),lens=52,flip=-1)
def one_arm_pulldown(b,t):
    ex=column((0,-1.02,0),facing=(0,1,0),arm_z=2.02); b.torso((0,.10,.50),lerp(6,-3,t),arch=5); b.head(lerp(-12,-4,t)); kneel(b,.13,.06); box((0,.32,-.0),(.56,.86,.024),'pad',bev=.01)
    b.shoulder('r',lerp(14,-6,t),lerp(8,-6,t)); S=b.J('upperarm_r'); c=(ex-S).normalized(); g=S+c*lerp(.575,.25,t)+V((0,0,-.20*t)); c=(ex-g).normalized(); b_=V((0,-c.z,c.y)); b_=-b_ if b_.z<0 else b_; e=handle(g,b_,ex); cable([e,ex]); b.arm('r',g,b_,c,(-.35,lerp(.1,.7,t),-1))
    b.shoulder('l',0,0); b.arm('l',b.J('thigh_l')+V((.125,-.02,.13)),(0,-1,0),(.05,-.12,-1),(.5,1,.0),curl=.35); return dict(cam=(-2.9,2.5,1.85),at=(0,-.38,1.06),lens=52,flip=-1)
def cable_row(b,t):
    ex=column((0,-1.30,0),facing=(0,1,0),arm_z=.86); hip=V((0,.20,.535)); pad((0,.18,.40),(.34,.62,.085)); beam((0,-1.1,.05),(0,.62,.05),.08,.07); beam((-.28,.55,.045),(.28,.55,.045),.08,.06); beam((0,.42,.07),(0,.42,.36),.07,.07); beam((0,-.10,.07),(0,-.10,.36),.07,.07)
    b.torso(hip,lerp(14,-5,t),arch=6); b.head(lerp(4,-2,t)); fy=-.60
    def f(sd,x):
        b.leg(sd,(x*.15,fy,.40),pole=(x*.25,-.1,1),foot=(x*.05,-.28,1),up=(0,1,.28)); R=cols(fx,V((0,-.27,.96))); box((x*.16,fy-.115,.45),(.16,.34,.025),'dark',R=R,bev=.006); beam((x*.16,fy-.15,.42),(0,fy-.18,.10),.05,.05)
        b.shoulder(sd,0,lerp(16,-14,t)); S=b.J('upperarm_'+sd); d=V((0,-.93,-.36)).normalized(); g=(S+d*.57).lerp(V((0,hip.y-.23,hip.z+.27)),t); g.x=x*.07; b.g=g; b.arm(sd,g,(0,0,1),(0,-1,lerp(-.25,.1,t)),(x*.5,.3,-1)); cyl(g-V((0,0,.065)),g+V((0,0,.065)),.017,'rubber')
    mir(f); g=b.g; e=V((0,g.y-.13,g.z))
    for x in(1,-1):
        for s in(1,-1): tube([(x*.07,g.y,g.z+s*.065),(x*.07,g.y-.02,g.z+s*.075),e],.007,'steel',.015)
    cable([e,ex]); return dict(cam=(-3.2,2.5,1.65),at=(0,-.36,.76),lens=52,flip=-1)
def db_row(b,t):
    flatbench(); hip=V((-.13,.30,.935)); b.torso(hip,lerp(80,76,t),arch=4,turn=0); b.head(66)
    b.leg('l',(0,.70,.545),pole=(0,-1,-1),foot=(0,1,-.12),up=(0,-.12,-1)); b.leg('r',(-.36,.34,.088),pole=(-.2,-1,0),foot=(-.3,-1,0)); b.shoulder('l',0,4); S=b.J('upperarm_l'); b.arm('l',(.05,S.y-.05,.470),(-1,0,0),(0,-1,0),(.3,1,0),curl=.06)
    b.shoulder('r',lerp(-4,6,t),lerp(14,-16,t)); S=b.J('upperarm_r'); g=(S+V((-.02,0,-.585))).lerp(S+V((-.03,.235,-.24)),t); b.arm('r',g,(0,-1,0),(0,0,-1),(-.25,.9,lerp(0,.6,t))); dumbbell(g,(0,1,0),.07,.125,.08); return dict(cam=(-3.1,1.9,1.75),at=(-.05,.05,.66),lens=58,flip=-1)
def bb_row(b,t):
    L=56; b.torso((0,.27,.885),L,arch=4); b.head(40); 
    def f(sd,x):
        b.leg(sd,(x*.15,.04,.088),pole=(x*.2,-1,0),foot=(x*.15,-1,0)); b.shoulder(sd,0,lerp(12,-14,t)); S=b.J('upperarm_'+sd); g=V((x*.30,S.y,S.z-.565)).lerp(V((x*.30,S.y+.155,S.z-.255)),t); b.g=g; b.arm(sd,g,(-x,0,0),(0,lerp(0,-.25,t),-1),(x*.5,.8,lerp(.1,.7,t)))
    mir(f); barbell(V((0,b.g.y,b.g.z)),(1,0,0),((.225,.055),)); return dict(cam=(-3.1,2.7,1.65),at=(0,.02,.74),lens=54,flip=-1)
def ohp(b,t):
    stand(b,lerp(-2,2,t),w=.14); k=smooth(max(0,min(1,(t-.42)/.5))); b.head(lerp(-14,2,k))
    def f(sd,x):
        b.shoulder(sd,lerp(3,15,t),lerp(4,0,t)); S=b.J('upperarm_'+sd); g=V((x*.27,S.y-lerp(.155+.05*min(1,t*4),.0,k),S.z+lerp(.045,.565,t))); b.g=g; b.arm(sd,g,(-x,0,0),(0,lerp(.12,0,t),1),(x*.55,-.6,-1))
    mir(f); barbell(V((0,b.g.y,b.g.z)),(1,0,0),((.225,.05),)); return dict(cam=(-2.5,-3.7,1.65),at=(0,0,1.12),lens=46)
def machine_ohp(b,t):
    uprightseat(); base(-.34,.92); b.torso((0,.09,.575),-8,arch=-1); b.head(-2); P=None
    def f(sd,x):
        nonlocal P
        b.shoulder(sd,lerp(3,15,t),0); b.leg(sd,(x*.24,-.42,.10),pole=(x*.2,-1,1.2),foot=(x*.2,-1,0)); S=b.J('upperarm_'+sd); g,P=arc(S+V((x*.16,-.09,.09)),S+V((x*.09,-.05,.55)),t,.78); q=V((x*.44,g.y,g.z)); p=V((x*.44,P.y,P.z)); k=(q-p).normalized()
        cyl(p-fx*.04,p+fx*.04,.05,'dark'); beam(p,q+k*.03,.045,.06); cyl(V((x*.45,g.y,g.z)),V((g.x-x*.07,g.y,g.z)),.018,'rubber'); b.arm(sd,g,(-x,0,0),(0,0,1),(x*1,-.35,-.8))
    mir(f); beam((-.44,P.y,P.z),(.44,P.y,P.z),.06,.06); tower(.92,h=1.75)
    for s in(1,-1): beam((s*.10,.80,.05),(s*.10,P.y,P.z),.05,.06)
    return dict(cam=(-2.8,-3.1,1.75),at=(0,.20,.95),lens=52)
def machine_lateral(b,t):
    uprightseat(); base(-.34,.80); tower(.76,h=1.5); b.torso((0,.09,.575),-6,arch=0); b.head(-2)
    def f(sd,x):
        b.shoulder(sd,lerp(0,7,t),0); b.leg(sd,(x*.22,-.42,.10),pole=(x*.2,-1,1.2),foot=(x*.2,-1,0)); S=b.J('upperarm_'+sd); a=rad(lerp(16,87,t)); d=V((x*math.sin(a),0,-math.cos(a))); m=V((x*math.cos(a),0,math.sin(a))); E=S+d*.275; g=E+V((0,-.325,0)); armE(b,sd,E,g,-d,(0,-1,0))
        P=V((S.x,.46,S.z)); cyl(P-V((0,.05,0)),P+V((0,.05,0)),.05,'dark'); beam(P,(x*.10,.60,S.z),.05,.05); c=S+d*.235+m*.088; pad(c+V((0,-.06,0)),(.15,.26,.07),R=cols(d,V((0,1,0)))) ; q=c+m*.05; k=P+d*.235+m*.13; beam(P,V((k.x,.46,k.z)),.045,.045); beam(V((k.x,.48,k.z)),q+V((0,-.10,0))-m*.005,.04,.035); cyl(g-d*.06,g+d*.06,.016,'rubber'); tube([g+d*.055,g+d*.055+m*.09,q+V((0,-.10,0))+d*.02],.010,'steel',.03)
    mir(f); beam((-.20,.60,b.J('upperarm_l').z),(.20,.60,b.J('upperarm_l').z),.06,.06); beam((0,.60,.07),(0,.60,1.12),.07,.07); return dict(cam=(-1.9,-3.6,1.7),at=(0,.08,.82),lens=56)
def cable_rear(b,t):
    stand(b,2,w=.14); E={sd:column((x*1.22,-.72,0),facing=(-x,.35,0),arm_z=1.62) for sd,x in(('l',1),('r',-1))}
    def f(sd,x):
        b.shoulder(sd,0,lerp(14,-14,t)); S=b.J('upperarm_'+sd); a=rad(lerp(108,0,t)); d=V((x*math.cos(a),-math.sin(a),.0)); g=S+d*.565+V((0,0,.03*x*(1-t))); o=E['r' if sd=='l' else 'l']; c=(o-g).normalized(); cyl(g-V((0,0,.05)),g+V((0,0,.05)),.016,'rubber'); cable([g,o]); b.arm(sd,g,(0,0,1),d+V((-x*.12,-.1,0)),(x*.4,.55*(t>.4)+.1,-.8))
    mir(f); return dict(cam=(-1.5,4.5,1.9),at=(0,-.18,1.04),lens=46,flip=-1)
def preacher(b,t):
    pad((0,.26,.50),(.34,.36,.085)); base(-.82,.46); beam((0,.26,.07),(0,.26,.46),.08,.08); b.torso((0,.22,.635),14,arch=0); b.head(16); tower(-.80,h=1.35); d0=V((0,-.76,-.65)).normalized(); n=V((0,-.65,.76)).normalized(); K={}
    def f(sd,x):
        b.shoulder(sd,2,8); b.leg(sd,(x*.22,-.20,.10),pole=(x*.35,-1,1.0),foot=(x*.2,-1,0)); S=b.J('upperarm_'+sd); E=S+d0*.275; E.x=x*.17; a=rad(lerp(-30,98,t)); d=V((0,-math.cos(a),math.sin(a))); g=E+d*.335; g.x=x*.16; K.update(S=S,E=E,d=d,g=g); armE(b,sd,E,g,(x,0,0),d)
    mir(f); S,E,d,g=K['S'],K['E'],K['d'],K['g']; c=V((0,S.y,S.z))+d0*.185-n*.092; pad(c,(.46,.34,.075),R=cols(fx,d0)); beam(c-n*.05,(0,-.16,.80),.08,.08); beam((0,-.18,.07),(0,-.18,.84),.08,.08)
    for s in(1,-1): p=V((s*.29,E.y,E.z)); cyl(p-fx*.03,p+fx*.03,.045,'dark'); beam(p,p+d*.335,.03,.05); beam(p-V((0,0,.02)),(s*.10,c.y-.02,c.z-.06),.04,.04)
    c=V((0,g.y,g.z)); cyl(c-fx*.30,c+fx*.30,.014,'steel')
    for s in(1,-1): cyl(c+fx*s*.09,c+fx*s*.235,.018,'rubber')
    return dict(cam=(-3.1,-2.2,1.65),at=(0,-.14,.80),lens=58)
def ez_curl(b,t):
    stand(b)
    def f(sd,x):
        b.shoulder(sd,0,2); S=b.J('upperarm_'+sd); E=S+V((x*.03,-.03-.05*t,-.275)); a=rad(lerp(12,132,t)); d=V((0,-math.sin(a),-math.cos(a))); w=V((0,-math.cos(a),math.sin(a))); g=E+d*.335; g.x=x*.18; b.g=g; b.w=w; b.arm(sd,g,V((x,0,0))+w*.4,d,(x*.25,.8,-.6))
    mir(f); ezbar(V((0,b.g.y,b.g.z)),b.w); return dict(cam=(-2.2,-3.8,1.45),at=(0,-.05,.93),lens=58)
def skull(b,t):
    flatbench(); b.torso((0,-.20,.565),-90,arch=-4); b.head(-88)
    def f(sd,x):
        b.shoulder(sd,2,2); b.leg(sd,(x*.28,-.52,.10),pole=(x*.35,-.6,1),foot=(x*.25,-1,0)); S=b.J('upperarm_'+sd); E=S+V((-x*.01,lerp(.10,.05,t),.262)); a=rad(lerp(-28,84,t)); d=V((0,math.cos(a),math.sin(a))); g=E+d*.335; g.x=x*.17; b.g=g; b.w=V((0,-math.sin(a),math.cos(a))); armE(b,sd,E,g,V((-x,0,0))+b.w*.35,d) if t<.93 else b.arm(sd,g,V((-x,0,0))+b.w*.35,d,(x*.3,-1,0))
    mir(f); ezbar(V((0,b.g.y,b.g.z)),-b.w); return dict(cam=(-3.0,-2.4,1.65),at=(0,.12,.64),lens=56)
def cg_bench(b,t):
    flatbench(); b.torso((0,-.20,.565),-90,arch=-5); b.head(-84)
    def f(sd,x):
        b.shoulder(sd,-4,-2); b.leg(sd,(x*.30,-.52,.10),pole=(x*.35,-.6,1),foot=(x*.25,-1,0)); S=b.J('upperarm_'+sd); g=V((x*.21,S.y+lerp(-.22,-.04,t),S.z+lerp(.150,.565,t))); b.g=g; b.arm(sd,g,(-x,0,0),(0,.03,1),(x*.55,-1,-.7))
    mir(f); g=b.g
    for s in(1,-1):
        beam((s*.56,.52,.05),(s*.56,.52,1.10),.06,.06); beam((s*.56,.30,.045),(s*.56,.78,.045),.07,.06); beam((s*.56,.50,1.0),(s*.56,.40,1.0),.05,.03,'dark'); beam((s*.56,.40,1.0),(s*.56,.40,1.05),.05,.02,'dark')
    beam((-.56,.52,.32),(.56,.52,.32),.05,.05); barbell(V((0,g.y,g.z)),(1,0,0),((.225,.055),)); return dict(cam=(-2.9,-2.7,1.75),at=(0,.0,.66),lens=58)
def smith_squat(b,t):
    L=lerp(4,20,t); Y=.10; h=lerp(.955,.56,t); tr=None
    hy=.05
    for _ in range(2): b.torso((0,hy,h),L,arch=6); tr=b.J('neck_01')+b.F@V((0,.085,-.055)); hy+=Y-tr.y
    b.torso((0,hy,h),L,arch=6); b.head(lerp(2,6,t)); f_=b.F
    def g(sd,x): b.leg(sd,(x*.19,-.17,.088),pole=(x*.5,-1,.1),foot=(x*.36,-1,0)); b.shoulder(sd,3,-14); b.arm(sd,(x*.42,tr.y,tr.z),(-x,0,0),f_@V((x*.05,-.15,1)),(x*.35,.9,-.8))
    mir(g); smithframe(tr.y,tr.z,.20); return dict(cam=(-3.0,-3.4,1.65),at=(0,.0,1.02),lens=47)
def dbs(b,r=.065,out=.05,fwd=0):
    def f(sd,x): b.shoulder(sd,0,0); S=b.J('upperarm_'+sd); g=S+V((x*out,-fwd,-.587)); b.arm(sd,g,(0,-1,0),(0,0,-1),(x*.3,1,0)); dumbbell(g,(0,1,0),r,.125,.075)
    mir(f)
def bss(b,t):
    b.torso((0,lerp(.10,.10,t),lerp(.875,.545,t)),lerp(6,20,t),arch=4); b.head(lerp(2,6,t)); pad((0,.70,.42),(.95,.32,.085))
    for s in(1,-1): beam((s*.36,.55,.045),(s*.36,.85,.045),.06,.05); beam((s*.36,.70,.06),(s*.36,.70,.38),.06,.06)
    beam((-.36,.70,.16),(.36,.70,.16),.05,.05); b.leg('r',(-.10,-.34,.088),pole=(-.1,-1,.1),foot=(-.05,-1,0)); b.leg('l',(.10,.62,.545),pole=(0,-.4,-1),foot=(0,1,-.10),up=(0,-.1,-1)); dbs(b); return dict(cam=(-3.0,-2.6,1.5),at=(0,.16,.74),lens=56)
def goblet(b,t):
    h=lerp(.955,.50,t); L=lerp(4,22,t); b.torso((0,lerp(.02,.20,t),h),L,arch=5); b.head(lerp(2,6,t)); m=(b.J('upperarm_l')+b.J('upperarm_r'))/2; F=b.F; u=F@V((0,0,1)); u=(u*.6+V((0,0,.4))).normalized(); top=m+F@V((0,-.225,-.055)); c=top-u*.105
    dumbbell(c,u,.080,.125,.085)
    def f(sd,x): b.leg(sd,(x*.23,-.0,.088),pole=(x*.6,-1,.1),foot=(x*.5,-1,0)); b.shoulder(sd,0,10); palmarm(b,sd,top+V((x*.062,0,-.02)),V((-x*.12,-.30,1)),(-x,0,0),(x*.55,-.15,-1),.28)
    mir(f); return dict(cam=(-2.7,-3.5,1.5),at=(0,-.02,.86),lens=54)
def db_rdl(b,t):
    L=lerp(4,72,t); b.torso((0,lerp(0,.24,t),lerp(.975,.93,t)),L,arch=3); b.head(lerp(0,52,t)); gy=lerp(-.17,-.12,t)
    def f(sd,x):
        b.leg(sd,(x*.12,.04,.088),pole=(x*.12,-1,0),foot=(x*.1,-1,0)); b.shoulder(sd,0,2); S=b.J('upperarm_'+sd); D=math.sqrt(max(.01,.59**2-(S.y-gy)**2)); g=V((x*.185,gy,S.z-D)); b.arm(sd,g,(-x,-.12,0),g-S,(x*.6,.8,0)); dumbbell(g,(1,.12*x,0),.062,.12,.07)
    mir(f); return dict(cam=(-3.1,2.4,1.5),at=(0,.0,.82),lens=56,flip=-1)
def lying_curl(b,t):
    hip=V((0,.02,.80)); pad((0,-.13,.655),(.42,1.02,.09)); base(-1.02,.62,.34); beam((0,-.45,.07),(0,-.45,.61),.08,.08); beam((0,.22,.07),(0,.22,.61),.08,.08); beam((0,-.55,.60),(0,.34,.60),.10,.05); b.torso(hip,88,arch=3); b.head(70); K={}
    def f(sd,x):
        a=rad(lerp(5,112,t)); k=V((x*.115,b.J('thigh_'+sd).y+.438,hip.z-.02)); d=V((0,math.cos(a),math.sin(a))); L=(b.rest['foot_'+sd].translation-b.rest['calf_'+sd].translation).length; b.leg(sd,k+d*L,pole=(0,.5,-1),foot=V((0,math.sin(a),-math.cos(a)))+d*.35,up=-d); K.update(k=k,d=d,L=L,n=V((0,-math.sin(a),math.cos(a))))
        b.shoulder(sd,6,8); q=V((x*.27,-.60,.60)); cyl(q-V((0,.065,0)),q+V((0,.065,0)),.017,'rubber'); tube([q+V((0,.06,0)),q+V((0,.09,-.03)),(x*.04,-.48,.56)],.013,'steel',.03); b.arm(sd,q,(0,-1,0),(-x*.1,-.1,-1),(x*1,.6,-.1))
    mir(f); k,d,L,n=K['k'],K['d'],K['L'],K['n']; p=V((0,k.y,k.z-.03))
    for s in(1,-1): q=p+fx*s*.265; cyl(q-fx*.03,q+fx*.03,.055,'dark'); beam(q,(s*.18,.22,.60),.05,.05); beam(q,q+d*(L-.05)+n*.10,.035,.055,up=n)
    r=p+d*(L-.05)+n*.125; roller(r-fx*.25,r+fx*.25,.052); tower(-1.0,h=1.25); return dict(cam=(-3.3,2.1,1.85),at=(0,-.12,.68),lens=54,flip=-1)
def back_ext(b,t):
    s2=.7071; u=V((0,-s2,s2)); fr=V((0,-s2,-s2)); A=V((0,.66,.26)); hip=A+u*.884; L=lerp(122,46,t); b.torso(hip,L,arch=2,pelvis_lean=lerp(112,46,t)); b.head(L-6)
    F=b.F; m=(b.J('upperarm_l')+b.J('upperarm_r'))/2
    def f(sd,x):
        b.leg(sd,A+V((x*.12,0,0)),pole=fr,foot=fr,up=u); b.shoulder(sd,2,14); k=.165 if x>0 else .200; palmarm(b,sd,m+F@V((-x*.085,-k,-.055)),F@V((-x*1,.0,.45)),F@V((0,1,0)),F@V((x*.5,-.55,-1)),.18)
        c=hip-u*.17+fr*.155+fx*x*.105; pad(c,(.17,.30,.085),R=cols(fx,u))
    mir(f); fp=A-u*.105+fr*.09; box(fp,(.50,.34,.025),'dark',R=cols(fx,fr),bev=.006); r=A+u*.05-fr*.115; roller(r-fx*.22,r+fx*.22,.05); c=hip-u*.17+fr*.215; beam(c-fx*.19,c+fx*.19,.06,.05); beam(c,fp+fr*.14,.06,.07); 
    for s in(1,-1): beam(r+fx*s*.24,fp+fx*s*.24+fr*.02,.035,.04)
    base(-.62,.86,.32); beam(c+fr*.03,(0,-.30,.07),.07,.07); beam(fp+fr*.10,(0,.70,.07),.07,.07) ; return dict(cam=(-3.4,1.5,1.55),at=(0,.0,.72),lens=54,flip=-1)
def deadlift(b,t):
    q=lambda a,m,c:a*(1-t)*(1-2*t)+m*4*t*(1-t)+c*t*(2*t-1); L=q(58,46,3); b.torso((0,q(.34,.27,0),q(.585,.80,.975)),L,arch=4); b.head(lerp(34,0,t)); gy=lerp(-.115,-.15,t)
    def f(sd,x):
        b.leg(sd,(x*.12,.04,.088),pole=(x*.2,-1,0),foot=(x*.15,-1,0)); b.shoulder(sd,0,4); S=b.J('upperarm_'+sd); D=math.sqrt(max(.01,.598**2-(S.y-gy)**2-(.05)**2)); g=V((x*.255,gy,max(.225,S.z-D))); b.g=g; b.arm(sd,g,(-x,0,0),g-S,(x*.7,.8,0))
    mir(f); barbell(V((0,b.g.y,b.g.z)),(1,0,0),((.225,.055),(.225,.055))); return dict(cam=(-3.1,2.7,1.5),at=(0,.02,.78),lens=52,flip=-1)
def thrust(b,t,Sw,az=.088):
    B=lerp(52,89,t); hip=put(b,Sw,-B,arch=-3); b.head(-B+34); mir(lambda sd,x:b.leg(sd,(x*.17,-.44,az),pole=(x*.25,-.3,1),foot=(x*.2,-1,0))); return hip
def hip_thrust(b,t):
    pad((0,.56,.375),(1.05,.32,.09)); 
    for s in(1,-1): beam((s*.40,.41,.045),(s*.40,.71,.045),.06,.05); beam((s*.40,.56,.06),(s*.40,.56,.34),.06,.06)
    beam((-.40,.56,.15),(.40,.56,.15),.05,.05); hip=thrust(b,t,(0,.50,.535)); c=hip+b.F@V((0,-.165,-.03)); c.x=0; barbell(c,(1,0,0),((.225,.055),(.225,.055))); cyl(c-fx*.20,c+fx*.20,.045,'pad',bev=.015)
    def f(sd,x): b.shoulder(sd,0,4); S=b.J('upperarm_'+sd); g=V((x*.34,c.y,c.z)); b.arm(sd,g,(-x,0,0),g-S+V((0,0,-.05)),(x*1,.0,-.25))
    mir(f); return dict(cam=(-3.2,-2.3,1.15),at=(0,.08,.42),lens=56)
def machine_thrust(b,t):
    hip=thrust(b,t,(0,.50,.60),.155); hip=V((0,hip.y,hip.z)); pad((0,.60,.47),(.62,.34,.10),(-6,0,0)); beam((0,.60,.07),(0,.60,.42),.10,.10); base(-.66,1.10,.36); box((0,-.50,.055),(.66,.44,.03),'dark',bev=.006); beam((-.28,-.50,.04),(.28,-.50,.04),.3,.03,'dark')
    c=hip+b.F@V((0,-.185,-.02)); roller(c-fx*.24,c+fx*.24,.065); a0,P=arc((0,.02,.45),(0,-.02,.80),0,.90)
    for s in(1,-1): p=V((s*.40,P.y,.44)); q=V((s*.40,c.y,c.z)); cyl(p-fx*.04,p+fx*.04,.05,'dark'); beam(p,q-(p-q).normalized()*.03,.045,.06); beam((s*.40,1.10,.05),p,.05,.06); cyl(q-fx*s*.17,q+fx*s*.02,.02,'steel'); beam((s*.40,1.10,.045),(0,1.10,.045),.06,.05)
    tower(1.12,h=1.3)
    def f(sd,x): b.shoulder(sd,0,4); g=V((x*.30,.13,.36)); cyl(g-V((0,.065,0)),g+V((0,.065,0)),.017,'rubber'); tube([g+V((0,.06,0)),g+V((0,.12,-.02)),(x*.26,.45,.36)],.013,'steel',.03); b.arm(sd,g,(0,-1,0),(0,-.1,-1),(x*1,.5,.2))
    mir(f); return dict(cam=(-3.4,-2.2,1.25),at=(0,.22,.52),lens=54)
def kickback(b,t):
    ex=column((0,-.76,0),facing=(0,1,0),arm_z=.22); hip=V((.03,.10,.955)); b.torso(hip,28,arch=5); b.head(14); b.leg('l',(.10,.08,.088),pole=(.1,-1,0),foot=(.05,-1,0)); a=rad(lerp(-6,42,t)); H=b.J('thigh_r'); d=V((-.10*t,math.sin(a),-math.cos(a))).normalized(); an=H+d*lerp(.80,.868,t); b.leg('r',an,pole=(-.05,-1,-.1),foot=V((0,-math.cos(a),-math.sin(a)))+d*.35,up=-d)
    K=b.J('calf_r'); A=b.J('foot_r'); s=(K-A).normalized(); c=A+s*.055; cyl(c-s*.028,c+s*.028,.054,'rubber',bev=.006); fwd=(V((0,-1,0))-s*V((0,-1,0)).dot(s)).normalized(); torus(c+fwd*.066,(1,0,0),.013,.004,'steel'); cable([c+fwd*.078,ex])
    def f(sd,x): b.shoulder(sd,4,10); b.arm(sd,(x*.17,-.745,1.24),(0,0,1),(0,-1,.0),(x*.7,.2,-.8))
    mir(f); return dict(cam=(-3.3,1.6,1.6),at=(0,-.02,.98),lens=50,flip=-1)
def abduction(b,t):
    pad((0,.02,.46),(.40,.44,.09)); pad((0,.30,.86),(.34,.09,.72),(-14,0,0)); base(-.60,.84,.28,.32); beam((0,.02,.07),(0,.02,.42),.08,.08); beam((0,.60,.07),(0,.40,.70),.07,.07); tower(.80,h=1.35); b.torso((0,.10,.60),-13,arch=-2); b.head(-3)
    def f(sd,x):
        p=rad(lerp(7,40,t)); H=b.J('thigh_'+sd); d=V((x*math.sin(p),-math.cos(p),0)); o=V((x*math.cos(p),math.sin(p),0)); k=H+d*.438; b.leg(sd,k+V((0,0,-.425))+d*.03,pole=d+V((0,0,.6)),foot=d); c=k+o*.092-d*.035; pad(c,(.065,.20,.17),R=cols(o,V((0,0,1)).cross(o))); q=c+o*.05; P=V((x*.13,-.06,.33)); cyl(P-V((0,0,.05)),P+V((0,0,.05)),.045,'dark'); l=V((q.x,q.y,.33)); beam(P,l,.045,.055); beam(l,q,.045,.045,up=(0,1,0)); z=.075; fc=k+d*-.0; beam(V((q.x,q.y,.33)),V((q.x,q.y,z)),.04,.04,up=(0,1,0)); w=k+d*.05; box((w.x,w.y,z-.01),(.24,.24,.025),'dark',R=cols(o,V((0,0,1)).cross(o)),bev=.006); beam(V((q.x,q.y,z)),V((w.x,w.y,z-.01)),.04,.03)
    mir(f); m=(b.J('upperarm_l')+b.J('upperarm_r'))/2; F=b.F
    mir(lambda sd,x:(b.shoulder(sd,2,14),palmarm(b,sd,m+F@V((-x*.085,-(.165 if x>0 else .200),-.075)),F@V((-x*1,.0,.40)),F@V((0,1,0)),F@V((x*.5,-.55,-1)),.18)))
    return dict(cam=(-3.7,-1.5,1.6),at=(0,.06,.70),lens=56)
def reverse_lunge(b,t):
    st=.12; box((0,-.14,st/2),(.62,.42,st),'dark',bev=.012); b.torso((0,lerp(-.12,.16,t),lerp(.975+st,.635,t)),lerp(3,17,t),arch=4); b.head(lerp(1,5,t)); b.leg('r',(-.11,-.12,st+.088),pole=(-.1,-1,.1),foot=(-.05,-1,0)); k=smooth(t); b.leg('l',(.11,lerp(-.12,.80,t),lerp(st+.088,.165,t)+.14*math.sin(math.pi*t)),pole=(0,-1,lerp(0,-.9,t)),foot=(0,-lerp(1,.35,k),-k*.95),up=(0,-k,1.02-k))
    if t>.75: b.setm('ball_l',Matrix.Translation(b.J('ball_l'))@b.rest['ball_l'].to_3x3().to_4x4())
    dbs(b); return dict(cam=(-3.5,1.9,1.5),at=(0,.16,.88),lens=50,flip=-1)
def seat_calf(b,t):
    pad((0,.20,.50),(.36,.40,.09)); base(-.86,.46); beam((0,.20,.07),(0,.20,.46),.08,.08); top=.15; box((0,-.42,top/2),(.52,.20,top),'dark',bev=.01); b.torso((0,.17,.635),8,arch=3); b.head(6)
    p=rad(lerp(16,-40,t)); fd=V((0,-math.cos(p),math.sin(p))); u=V((0,math.sin(p),math.cos(p))); B=V((0,-.36,top+.006)); an=B-fd*.125+u*.088; Z=[]
    def f(sd,x):
        b.leg(sd,an+V((x*.12,0,0)),pole=(x*.1,-1,1.2),foot=fd,up=u); k='ball_'+sd
        if t>.2: b.setm(k,Matrix.Translation(b.J(k))@b.rest[k].to_3x3().to_4x4())
        kn=b.J('calf_'+sd); Z.append(kn); 
    mir(f); kn=Z[0]; c=V((0,kn.y+.075,kn.z+.115)); pad(c,(.40,.15,.10)); P=V((0,-.88,.56)); beam((0,-.86,.05),P,.08,.08); cyl(P-fx*.06,P+fx*.06,.045,'dark'); e=c+V((0,0,.06)); beam(P,e+V((0,.03,0)),.05,.06); pk=P.lerp(e,.42)
    cyl(pk-fx*.26,pk+fx*.26,.024,'steel')
    for s in(1,-1): plate(pk+fx*s*.09,(1,0,0),.185,.045); plate(pk+fx*s*.14,(1,0,0),.185,.045)
    beam(e,e+V((0,0,.12)),.04,.04)
    def g(sd,x): b.shoulder(sd,0,6); q=e+V((x*.13,0,.13)); cyl(q-fx*.07,q+fx*.07,.017,'rubber'); b.arm(sd,q,(-x,0,0),(0,-1,-.45),(x*.8,.4,-.8))
    mir(g); cyl(e+V((-.2,0,.13)),e+V((.2,0,.13)),.012,'steel'); return dict(cam=(-3.1,2.3,1.45),at=(0,-.18,.66),lens=58,flip=-1)
def press_calf(b,t):
    A=45; u=V((0,-math.cos(rad(A)),math.sin(rad(A)))); n=V((0,math.sin(rad(A)),math.cos(rad(A)))); B=48; ub=V((0,math.cos(rad(B)),math.sin(rad(B)))); nb=V((0,-math.sin(rad(B)),math.cos(rad(B)))); hip=V((0,.30,.36)); c=hip-nb*.135+ub*.34; pad(c,(.40,.80,.09),R=cols(fx,ub)); sc=hip-V((0,.02,.155)); pad(sc,(.42,.36,.09),(-14,0,0))
    beam((0,-1.05,.05),(0,.98,.05),.09,.07); beam((-.44,.98,.045),(.44,.98,.045),.08,.06); beam((-.44,-1.05,.045),(.44,-1.05,.045),.08,.06); beam((0,.82,.06),c-nb*.05+ub*.1,.07,.07); beam((0,.30,.06),sc-V((0,0,.05)),.07,.07); b.torso(hip,-(90-B),arch=-6); b.head(-(90-B)+20); r0=V((0,.02,.20))
    for s in(1,-1): cyl(r0+fx*s*.36,r0+u*1.66+fx*s*.36,.026,'steel'); beam((s*.36,-1.05,.05),r0+u*1.60+fx*s*.36,.06,.06)
    beam(r0-fx*.4,r0+fx*.4,.06,.06); beam(r0+u*1.66-fx*.4,r0+u*1.66+fx*.4,.06,.06)
    p=rad(lerp(-20,38,t)); fd=n*math.cos(p)+u*math.sin(p); up=-u*math.cos(p)+n*math.sin(p); off=-fd*.125+up*.088; cc=.17; H=V((0,b.J('thigh_l').y,b.J('thigh_l').z)); dn=cc+off.dot(n); d=math.sqrt(.868**2-dn**2)-off.dot(u); Bp=H+u*d+n*cc; P=Bp+n*.235; R=cols(fx,n); box(P+u*.018,(.66,.54,.03),'dark',R=R,bev=.006); sl=P+u*.12-n*.10; beam(sl-fx*.36,sl+fx*.36,.10,.12); beam(sl,P+u*.035+n*.05,.10,.06)
    def f(sd,x):
        b.shoulder(sd,0,0); b.leg(sd,Bp+off+V((x*.13,0,0)),pole=n+V((x*.1,.0,0)),foot=fd,up=up)
        if t>.35: k='ball_'+sd; Q=cols(fx,-n,-u); b.setm(k,Matrix.Translation(b.J(k))@(Q@cols((1,0,0),(0,1,0),(0,0,1)).inverted()@b.rest[k].to_3x3()).to_4x4())
        q=hip+V((x*.27,-.10,.04)); cyl(q-V((0,.06,0)),q+V((0,.06,0)),.017,'rubber'); tube([q+V((0,.05,0)),q+V((0,.09,-.02)),V((x*.18,.32,.24))],.013,'steel',.03); b.arm(sd,q,(0,-1,0),V((x*.01,-.45,-1)),(x*.6,.9,.1)); pk=sl+fx*x*.36; cyl(pk,pk+fx*x*.24,.024,'steel')
        for k in(.07,.12): plate(pk+fx*x*k,(1,0,0),.225,.045)
    mir(f); return dict(cam=(-3.9,2.3,1.7),at=(0,-.10,.66),lens=54,flip=-1)
def cable_crunch(b,t):
    ex=column((0,-1.05,0),facing=(0,1,0),arm_z=1.98); b.torso((0,lerp(.24,.30,t),lerp(.505,.49,t)),lerp(16,92,t),arch=0,pelvis_lean=lerp(14,34,t)); L=lerp(16,92,t); b.head(L+lerp(2,16,t)); kneel(b,.12,.18); box((0,.40,0),(.56,.90,.024),'pad',bev=.01); F=b.F; hd=b.J('head'); G=[]; C=hd+F@V((0,-.115,.055)); C.x=0; e=C+(ex-C).normalized()*.25
    def f(sd,x):
        b.shoulder(sd,4,14); g=C+V((x*.115,0,0)); r=(e-g).normalized(); bx=-r; f_=bx.cross(V((-1,0,0))); G.append(g); b.arm(sd,g,bx,f_,F@V((x*.35,-1,-.7))); ropeends(g,e)
    mir(f); torus(e,(1,0,0),.013,.004,'steel'); cable([e,ex]); return dict(cam=(-3.5,-1.5,1.65),at=(0,-.22,.98),lens=48)
def ab_machine(b,t):
    pad((0,.04,.50),(.38,.42,.09)); base(-.52,.96,.28,.32); beam((0,.04,.07),(0,.04,.46),.08,.08); pad((0,.265,.80),(.32,.085,.30),(-4,0,0)); beam((0,.60,.07),(0,.32,.80),.07,.07); tower(.92,h=1.55); L=lerp(-2,46,t); b.torso((0,.10,.635),L,arch=0,pelvis_lean=lerp(-2,8,t)); b.head(L+lerp(2,8,t)); F=b.F; m=(b.J('upperarm_l')+b.J('upperarm_r'))/2; P=V((0,.13,.84)); up=m+F@V((0,.10,.22))
    for s in(1,-1): p=P+fx*s*.31; q=up+fx*s*.31; cyl(p-fx*.035,p+fx*.035,.055,'dark'); beam(p,q,.045,.06); beam(p,(s*.16,.44,.56),.045,.05); beam((s*.16,.44,.56),(0,.50,.40),.045,.05)
    beam(up-fx*.33,up+fx*.33,.05,.05); pc=m+F@V((0,.165,.04)); pad(pc,(.32,.09,.24),R=F); beam(pc+F@V((0,.05,.06)),up,.05,.04)
    def f(sd,x):
        b.shoulder(sd,4,10); S=b.J('upperarm_'+sd); g=S+F@V((x*.055,-.10,.175)); cyl(g-F@fx*.065,g+F@fx*.065,.017,'rubber'); tube([g+F@V((x*.06,0,0)),g+F@V((x*.075,.02,.02)),up+fx*x*.25],.011,'steel',.03); b.arm(sd,g,F@V((-x,0,0)),F@V((0,.15,1)),F@V((x*.55,-1,-.7))); b.leg(sd,(x*.13,-.34,.20),pole=(x*.1,-1,1.2),foot=(0,-1,-.1))
    mir(f); r=V((0,-.445,.315)); roller(r-fx*.22,r+fx*.22,.05); beam((0,-.50,.07),(0,-.50,.30),.05,.05); box((0,-.36,.095),(.46,.26,.025),'dark',bev=.006); beam((0,-.36,.05),(0,-.36,.09),.1,.05); return dict(cam=(-3.1,-2.4,1.65),at=(0,.10,.82),lens=56)
def leg_raise(b,t):
    Z=2.24; rig(Z); put(b,(0,.03+.06*t,Z-.578),lerp(-1,-10,t),arch=0,pelvis_lean=lerp(0,-26,t)); b.head(lerp(2,8,t)); a=rad(lerp(2,98,t)); d=V((0,-math.sin(a),-math.cos(a))); fr=V((0,-math.cos(a),math.sin(a)))
    def f(sd,x): b.shoulder(sd,15,2); b.leg(sd,b.J('thigh_'+sd)+d*.862+V((-x*.02,0,0)),pole=fr,foot=fr+d*1.0,up=fr-d*.4); b.arm(sd,(x*.27,0,Z),(-x,0,0),(0,-.05,1),(x*1,-.2,0))
    mir(f); return dict(cam=(-3.2,-3.0,1.85),at=(0,-.12,1.22),lens=46)
def ab_wheel(b,t):
    ky=.62; p=rad(lerp(84,33,t)); hip=V((0,ky-math.cos(p)*.436,.06+math.sin(p)*.436)); b.torso(hip,lerp(66,83,t),arch=lerp(-4,-3,t)); b.head(lerp(76,70,t)); box((0,ky+.16,0),(.56,.74,.024),'pad',bev=.01); G={}
    mir(lambda sd,x:b.leg(sd,(x*.11,ky+.425,.095),pole=(0,-1,-1),foot=(0,1,-.12),up=(0,-.12,-1)))
    def f(sd,x): b.shoulder(sd,lerp(0,14,t),lerp(8,4,t)); S=b.J('upperarm_'+sd); dz=S.z-.10; g=V((x*.13,S.y-math.sqrt(max(.0004,.585**2-dz*dz-.06**2)),.10)); G['g']=g; b.arm(sd,g,(-x,0,0),g-S,(x*1,.3,.2))
    mir(f); c=V((0,G['g'].y,.10)); cyl(c-fx*.032,c+fx*.032,.100,'rubber',96,.012); cyl(c-fx*.036,c+fx*.036,.062,'frame',64,.004); torus(c+fx*.034,(1,0,0),.074,.004,'accent'); torus(c-fx*.034,(1,0,0),.074,.004,'accent'); cyl(c-fx*.20,c+fx*.20,.010,'steel')
    for s in(1,-1): cyl(c+fx*s*.065,c+fx*s*.195,.018,'dark')
    return dict(cam=(-3.7,-1.5,.72),at=(0,-.12,.36),lens=54)
def pallof(b,t):
    ex=column((1.0,-.24,0),facing=(-1,0,0),arm_z=1.26); b.torso((0,.02,.945),4,arch=4); b.head(1); mir(lambda sd,x:b.leg(sd,(x*.21,.03,.088),pole=(x*.35,-1,0),foot=(x*.2,-1,0))); S=b.J('upperarm_l'); y=lerp(S.y-.22,S.y-.55,t); g=V((0,y,S.z-.13)); e=handle(g,(0,0,1),ex,.17); cable([e,ex])
    def f(sd,x): b.shoulder(sd,0,lerp(8,14,t)); b.arm(sd,g+V((0,0,x*.040)),(0,0,1),(-x*lerp(.85,.45,t),-lerp(.5,.9,t),0),(x*1,.35,-.75))
    mir(f); return dict(cam=(-1.9,-4.0,1.5),at=(.26,-.04,1.0),lens=54)
_b=['midback','lats']
ALL.update(db_bench=(db_bench,['chest'],['front','triceps'],1),incline_smith=(incline_smith,['chest'],['front','triceps'],1),incline_machine=(incline_machine,['chest'],['front','triceps'],1),pec_deck=(pec_deck,['chest'],[],1),dip=(dip,['chest'],['triceps','front'],1),push_up=(push_up,['chest'],['triceps','abs'],1),
pull_up=(pull_up,['lats'],['biceps','midback'],1),neutral_pulldown=(neutral_pulldown,['lats'],['biceps','midback'],1),one_arm_pulldown=(one_arm_pulldown,['lats'],['biceps'],-1),cable_row=(cable_row,_b,['biceps'],1),db_row=(db_row,_b,['biceps'],-1),bb_row=(bb_row,_b,['biceps','hams'],1),
ohp=(ohp,['delts','front'],['triceps'],1),machine_ohp=(machine_ohp,['delts','front'],['triceps'],1),machine_lateral=(machine_lateral,['side'],[],1),cable_rear=(cable_rear,['rear'],['midback'],1),preacher=(preacher,['biceps'],[],1),ez_curl=(ez_curl,['biceps'],[],1),skull=(skull,['triceps'],[],1),cg_bench=(cg_bench,['triceps'],['chest','front'],1),
smith_squat=(smith_squat,['quads'],['glutes'],1),bss=(bss,['quads'],['glutes'],-1),goblet=(goblet,['quads'],['glutes','abs'],1),db_rdl=(db_rdl,['hams'],['glutes','erectors'],1),lying_curl=(lying_curl,['hams'],[],1),back_ext=(back_ext,['hams'],['glutes','erectors'],1),deadlift=(deadlift,['erectors','midback','lats','traps'],['hams','glutes'],1),
hip_thrust=(hip_thrust,['glutes'],['hams'],1),machine_thrust=(machine_thrust,['glutes'],['hams'],1),kickback=(kickback,['glutes'],[],-1),abduction=(abduction,['glutes','abductors'],[],1),reverse_lunge=(reverse_lunge,['glutes'],['quads'],-1),seat_calf=(seat_calf,['calves'],[],1),press_calf=(press_calf,['calves'],[],1),
cable_crunch=(cable_crunch,['abs'],[],1),ab_machine=(ab_machine,['abs'],[],1),leg_raise=(leg_raise,['abs'],[],1),ab_wheel=(ab_wheel,['abs'],[],1),pallof=(pallof,['abs','obliques'],[],1))
NEW=['db_bench','incline_smith','incline_machine','pec_deck','dip','push_up','pull_up','neutral_pulldown','one_arm_pulldown','cable_row','db_row','bb_row','ohp','machine_ohp','machine_lateral','cable_rear','preacher','ez_curl','skull','cg_bench','smith_squat','bss','goblet','db_rdl','lying_curl','back_ext','deadlift','hip_thrust','machine_thrust','kickback','abduction','reverse_lunge','seat_calf','press_calf','cable_crunch','ab_machine','leg_raise','ab_wheel','pallof']
