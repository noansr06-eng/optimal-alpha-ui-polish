import math
from mathutils import Vector as V,Matrix
from kit import *
rad=math.radians
def mir(f):
    for sd,x in(('l',1),('r',-1)): f(sd,x)
lerp=lambda a,b,t:a+(b-a)*t
def incline_db(b,t):
    A=32; ux=V((0,math.cos(rad(A)),math.sin(rad(A)))); n=V((0,-math.sin(rad(A)),math.cos(rad(A)))) # up the bench, and out of it
    seat=V((0,-.12,.44)); hinge=V((0,.10,.45)); hip=V((0,.03,.575))
    c=hinge+ux*.40; pad(c-n*.0,(.29,.86,.075),(A,0,0)); pad(seat+V((0,.0,-.01)),(.31,.34,.075),(9,0,0))
    beam((0,-.42,.05),(0,.72,.05),.07,.06); beam((0,-.2,.07),(0,-.02,.38),.06,.06); beam((0,.42,.07),c-n*.05+ux*.05,.055,.05,'steel'); beam((0,-.25,.37),(0,.14,.38),.06,.05); beam(hinge-n*.05-ux*.05,hinge-n*.05+ux*.72,.055,.03)
    beam((-.27,-.42,.045),(.27,-.42,.045),.06,.05); beam((-.33,.72,.045),(.33,.72,.045),.06,.05)
    b.torso(hip,-(90-A),arch=-3); b.head(-(90-A)+16)
    def f(sd,x):
        b.shoulder(sd,-4,-6); b.leg(sd,(x*.30,-.50,.10),pole=(x*.35,-1,.5),foot=(x*.25,-1,0))
        S=b.J('upperarm_'+sd); up=V((0,-.10,1)).normalized(); g=V((x*lerp(.40,.235,t),S.y-lerp(.03,.02,t)-.02,S.z+lerp(.13,.565,t)))
        ax=V((x*1,-.22+.1*t,0)).normalized(); b.arm(sd,g,-ax*x if False else V((-x,.22-.1*t,0)),(x*.05,.06,1),(x*1,-.42,-1.1)); dumbbell(g,ax)
    mir(f); return dict(cam=(-3.0,-2.5,1.75),at=(0,.05,.80),lens=64)
def cs_row(b,t):
    A=52 # chest pad angle from the floor
    u=V((0,-math.cos(rad(A)),math.sin(rad(A)))); n=V((0,math.sin(rad(A)),math.cos(rad(A)))) # up the pad (toward the front), and out of it, to the lifter
    base=V((0,.02,1.08)); ch=base+u*.27; pad(ch-n*.045,(.27,.56,.09),R=Matrix((V((1,0,0)),u,V((1,0,0)).cross(u))).transposed())
    beam(ch-n*.10-u*.2,ch-n*.10+u*.2,.07,.05); beam((0,-.62,.05),(0,.86,.05),.09,.07); beam((0,-.28,.08),ch-n*.12,.08,.08); beam((-.34,-.62,.045),(.34,-.62,.045),.08,.06); beam((-.30,.86,.045),(.30,.86,.045),.08,.06)
    hip=ch-u*.62+n*.135; b.torso(hip,90-A+2,arch=-2); b.head(90-A-26)
    foot=hip+V((0,.24,0)); fz=.17
    # angled foot plate
    box((0,foot.y+.02,fz-.055),(.62,.34,.02),'dark',(-14,0,0),.006); 
    # lever arms pivot in front, carry the plates behind the hands
    piv=V((0,-.70,.74)); beam((0,-.60,.07),(0,-.70,.78),.08,.08)
    cyl((-.30,piv.y,piv.z),(.30,piv.y,piv.z),.032,'steel')
    def f(sd,x):
        b.shoulder(sd,lerp(0,2,t),lerp(16,-14,t)); b.leg(sd,(x*.17,foot.y+.01,fz+.045),pole=(x*.15,-1,.1),foot=(x*.12,-1,-.0),up=(0,.25,1))
        S=b.J('upperarm_'+sd); g0=S+V((x*.02,-.10,-.60)); L=(g0-piv); r=math.hypot(L.y,L.z); a0=math.atan2(L.z,L.y); a=a0+t*.50; p=V((0,math.cos(a),math.sin(a))); q=V((0,-math.sin(a),math.cos(a)))
        X=V((x*.285,0,0)); P=piv+X; g=P+p*r; g.x=x*.255
        end=P+p*(r+.20); beam(P-p*.05,end,.05,.065,up=q); cyl(P-V((x*.045,0,0)),P+V((x*.045,0,0)),.05,'dark')
        h=P+p*r+q*0; tube([P+p*(r-.09)+q*.0,V((g.x,0,0))+V((0,(P+p*(r-.09)).y,(P+p*(r-.09)).z))+q*.075,V((g.x,0,0))+V((0,(P+p*(r+.09)).y,(P+p*(r+.09)).z))+q*.075,P+p*(r+.09)],.014,'steel',.03)
        gg=V((g.x,(P+p*r).y,(P+p*r).z))+q*.075; cyl(gg-p*.065,gg+p*.065,.0185,'rubber')
        pk=P+p*(r+.13); cyl(pk,pk+V((x*.22,0,0)),.024,'steel'); plate(pk+V((x*.075,0,0)),(1,0,0),.185,.045); plate(pk+V((x*.125,0,0)),(1,0,0),.185,.045)
        E=S; fdir=(gg-(S+V((x*.10,lerp(0,.30,t),lerp(-.3,-.12,t))))).normalized(); b.arm(sd,gg,-p,fdir,(x*.55,.9,.25))
    mir(f); return dict(cam=(-3.3,1.55,1.75),at=(0,.0,.88),lens=62,flip=-1)
def cable_lateral(b,t):
    ex=column((.95,-.26,0),facing=(-1,0,0),arm_z=.30)
    b.torso((0,.0,.975),4,arch=5); b.head(2,0)
    b.leg('l',(.15,.03,.088),pole=(.2,-1,0),foot=(.15,-1,0)); b.leg('r',(-.15,.03,.088),pole=(-.2,-1,0),foot=(-.15,-1,0))
    # the working arm is the one away from the stack; the cable crosses in front of the body
    b.shoulder('r',lerp(0,7,t),4); S=b.J('upperarm_r'); a=rad(lerp(14,88,t)); d=V((-math.sin(a)*.97,-.24,-math.cos(a))).normalized(); g=S+d*.60; g.y-=lerp(.10,.04,t)
    e=handle(g,(0,1,0) if t>.5 else (0.2,1,0),ex); cable([e,ex]); b.arm('r',g,V((0,-1,0)),d,(-.25,.55,-.25 if t>.5 else .1))
    b.shoulder('l',0,0); b.arm('l',b.J('thigh_l')+V((.135,-.02,.13)),(0,-1,0),(.05,-.12,-1),(.5,1,.0),curl=.35)
    return dict(cam=(-1.15,-4.1,1.45),at=(.24,0,1.03),lens=60)
def pulldown(b,t):
    # tower behind the bar, lifter faces it
    y=-.78
    for s in(1,-1): beam((s*.20,y,.05),(s*.20,y,2.22),.05,.08)
    beam((-.24,y,2.22),(.24,y,2.22),.08,.06); beam((0,y,2.25),(0,.02,2.25),.07,.07); beam((-.33,y,.04),(.33,y,.04),.09,.06); beam((0,y,.04),(0,.36,.04),.08,.06); beam((-.28,.36,.04),(.28,.36,.04),.08,.06); stack((0,y,0),(0,1,0),used=7,h=2.15)
    pulley((0,-.05,2.17),(1,0,0),.06); pulley((0,y+.05,2.17),(1,0,0),.06)
    pad((0,.10,.50),(.34,.36,.08)); beam((0,.10,.06),(0,.10,.46),.07,.07)
    beam((0,-.28,.06),(0,-.28,.74),.06,.06); roller((-.27,-.22,.745),(-.05,-.22,.745),.062); roller((.05,-.22,.745),(.27,-.22,.745),.062)
    b.torso((0,.12,.635),lerp(-6,-16,t),arch=6); b.head(lerp(-20,-14,t))
    def f(sd,x):
        b.shoulder(sd,lerp(16,-6,t),-4); b.leg(sd,(x*.16,-.40,.10),pole=(x*.1,-1,1.2),foot=(x*.1,-1,0)); S=b.J('upperarm_'+sd)
        g=V((x*.40,lerp(S.y-.10,S.y-.17,t),lerp(S.z+.52,S.z+.03,t))); b.g=g; b.arm(sd,g,(-x*1,0,-.12),(-x*.05,lerp(-.05,.1,t),1),(x*1,-.35,-.9))
    mir(f); g=b.g; z,yy=g.z,g.y; tube([(-.60,yy,z-.075),(-.47,yy,z-.012),(-.3,yy,z+.012),(.3,yy,z+.012),(.47,yy,z-.012),(.60,yy,z-.075)],.0145,'steel',.05)
    for s in(1,-1): cyl((s*.32,yy,z+.012),(s*.49,yy,z-.02),.018,'rubber')
    tube([(-.05,yy,z+.012),(0,yy,z+.07),(.05,yy,z+.012)],.006,'steel',.02); cable([(0,yy,z+.07),(0,yy+(-.0),2.17)]); cable([(0,yy,2.23),(0,y+.05,2.23)])
    return dict(cam=(-2.9,2.75,1.95),at=(0,-.22,1.12),lens=52,flip=-1)
def squat(b,t):
    h=lerp(.965,.56,t); L=lerp(8,38,t); hp=V((0,lerp(.02,.27,t),h)); b.torso(hp,L,arch=8); b.head(lerp(4,14,t))
    f=b.F; tr=b.J('neck_01')+f@V((0,.085,-.055))
    def g(sd,x):
        b.leg(sd,(x*.20,.07,.088),pole=(x*.55,-1,.1),foot=(x*.42,-1,0)); b.shoulder(sd,3,-14); q=V((x*.42,tr.y,tr.z)); b.arm(sd,q,(-x,0,0),f@V((x*.05,-.15,1)),(x*.35,.9,-.8))
    mir(g); barbell(tr,(1,0,0),((.225,.055),(.225,.055)))
    return dict(cam=(-3.0,-3.3,1.55),at=(0,.0,.88 if t<.5 else .78),lens=58)
def leg_ext(b,t):
    A=18; hip=V((0,.12,.60)); pad((0,-.06,.50),(.42,.44,.09),(6,0,0)); pad((0,.345,.80),(.40,.09,.60),(-A+4,0,0))
    beam((0,-.10,.05),(0,.75,.05),.08,.07); beam((-.30,-.10,.045),(.30,-.10,.045),.08,.06); beam((-.32,.75,.045),(.32,.75,.045),.08,.06); beam((0,.05,.08),(0,.05,.45),.08,.08); beam((0,.62,.08),(0,.40,.62),.07,.07); beam((-.2,-.05,.43),(.2,-.05,.43),.05,.05)
    b.torso(hip,-A,arch=-4); b.head(-3); kz=hip.z+.02
    def g(sd,x):
        a=rad(lerp(-82,-4,t)); K=V((x*.135,b.J('thigh_'+sd).y-.44,kz)); b.K=K; d=V((0,-math.cos(a),math.sin(a))); L=(b.rest['foot_'+sd].translation-b.rest['calf_'+sd].translation).length
        b.leg(sd,K+d*L,pole=(0,-1,1.0) if t<.5 else (0,-.05,1),foot=d.cross(V((-1,0,0)))*1+d*.12,up=-d); b.d=d; b.L=L
        b.shoulder(sd,0,0); q=V((x*.275,.02,.60)); cyl(q+V((0,-.065,0)),q+V((0,.065,0)),.017,'rubber'); tube([q+V((0,.06,0)),q+V((0,.10,-.02)),(x*.20,.10,.46)],.013,'steel',.03); b.arm(sd,q,(0,-1,0),(x*.02,-.25,-1),(x*.35,1,.1))
    mir(g); K,d,L=b.K,b.d,b.L; n=-d.cross(V((-1,0,0))); piv=V((0,K.y,K.z-.03))
    for s in(1,-1):
        P=piv+V((s*.265,0,0)); cyl(P-V((.03,0,0)),P+V((.03,0,0)),.055,'dark'); beam(P,P+d*(L-.07)+n*.125,.035,.055,up=n); beam(P,(s*.20,-.05,.43),.05,.05)
    r=piv+d*(L-.07)+n*.125; roller(r-V((.25,0,0)),r+V((.25,0,0)),.055)
    for s in(1,-1): beam((s*.13,.75,.05),(s*.13,.75,1.35),.045,.06)
    beam((-.17,.75,1.35),(.17,.75,1.35),.07,.05); stack((0,.75,0),(0,1,0),w=.2,d=.12,n=12,used=6,h=1.3)
    return dict(cam=(-3.2,-2.35,1.55),at=(0,.02,.68),lens=66)

def flatbench(L=1.25):
    pad((0,.12,.42),(.30,L,.085)); beam((0,-.42,.05),(0,.66,.05),.07,.06); 
    for y in(-.40,.62): beam((-.27,y,.045),(.27,y,.045),.06,.05); beam((0,y+(.06 if y<0 else -.06),.06),(0,y+(.06 if y<0 else -.06),.38),.06,.06)
def bench(b,t):
    flatbench(); b.torso((0,-.20,.565),-90,arch=-5); b.head(-84)
    def f(sd,x):
        b.shoulder(sd,-4,-6); b.leg(sd,(x*.30,-.52,.10),pole=(x*.35,-.6,1),foot=(x*.25,-1,0)); S=b.J('upperarm_'+sd)
        g=V((x*.40,S.y+lerp(-.17,-.03,t),S.z+lerp(.145,.545,t))); b.g=g; b.arm(sd,g,(-x,0,0),(x*.02,.03,1),(x*1,-.62,-.9))
    mir(f); g=b.g; y=.36
    for s in(1,-1):
        beam((s*.56,.52,.05),(s*.56,.52,1.10),.06,.06); beam((s*.56,.30,.045),(s*.56,.78,.045),.07,.06); beam((s*.56,.50,1.0),(s*.56,.40,1.0),.05,.03,'dark'); beam((s*.56,.40,1.0),(s*.56,.40,1.05),.05,.02,'dark')
    beam((-.56,.52,.32),(.56,.52,.32),.05,.05); barbell(V((0,g.y,g.z)),(1,0,0),((.225,.055),)); return dict(cam=(-2.9,-2.7,1.75),at=(0,.0,.66),lens=58)
def stand(b,lean=3,z=.975,w=.15,y=.03):
    b.torso((0,0,z),lean,arch=4); b.head(1); mir(lambda sd,x:b.leg(sd,(x*w,y,.088),pole=(x*.2,-1,0),foot=(x*.15,-1,0)))
def db_lateral(b,t):
    stand(b)
    def f(sd,x):
        b.shoulder(sd,lerp(0,7,t),3); S=b.J('upperarm_'+sd); a=rad(lerp(12,86,t)); d=V((x*math.sin(a)*.97,-.26,-math.cos(a))).normalized(); g=S+d*.60; b.arm(sd,g,(0,-1,0),d,(x*.2,.6,-.2)); dumbbell(g,(0,1,0),.058,.12,.06)
    mir(f); return dict(cam=(-1.3,-4.2,1.45),at=(0,0,.93),lens=60)
def curl(b,t,kind):
    stand(b); hx=.235 if kind=='hammer' else .19
    def f(sd,x):
        b.shoulder(sd,0,2); S=b.J('upperarm_'+sd); E=S+V((x*.03,-.03-.05*t,-.275)); a=rad(lerp(12,132,t)); d=V((0,-math.sin(a),-math.cos(a))); g=E+d*.335; g.x=x*hx; b.g=g
        ax=V((0,-math.cos(a),math.sin(a))) if kind=='hammer' else V((x,0,0)); b.arm(sd,g,ax,d,(x*.25,.8,-.6))
        if kind=='hammer': dumbbell(g,ax,.058,.12,.06)
    mir(f); g=b.g
    if kind=='cable':
        ex=column((0,-1.0,0),facing=(0,1,0),arm_z=.20); c=V((0,g.y,g.z)); cyl(c-V((.28,0,0)),c+V((.28,0,0)),.014,'steel'); 
        for s in(1,-1): cyl(c+V((s*.13,0,0)),c+V((s*.27,0,0)),.018,'rubber')
        e=c+(ex-c).normalized()*.07; tube([c-V((.05,0,0)),e,c+V((.05,0,0))],.006,'steel',.02); cable([e,ex]); return dict(cam=(-3.4,-1.5,1.55),at=(0,-.40,1.0),lens=54)
    return dict(cam=(-2.0,-3.9,1.45),at=(0,-.05,.93),lens=60)
def pushdown(b,t):
    b.torso((0,.03,.965),10,arch=4); b.head(6); mir(lambda sd,x:b.leg(sd,(x*.14,.06,.088),pole=(x*.2,-1,0),foot=(x*.15,-1,0))); ex=column((0,-.95,0),facing=(0,1,0),arm_z=1.98)
    def f(sd,x):
        b.shoulder(sd,-3,4); S=b.J('upperarm_'+sd); E=S+V((x*.02,-.05,-.27)); a=rad(lerp(118,22,t)); d=V((0,-math.sin(a),-math.cos(a))); g=E+d*.335; g.x=x*.16; b.g=g; b.arm(sd,g,(-x,0,0),d,(x*.2,.8,-.7))
    mir(f); g=b.g; c=V((0,g.y,g.z)); cyl(c-V((.26,0,0)),c+V((.26,0,0)),.014,'steel')
    for s in(1,-1): cyl(c+V((s*.10,0,0)),c+V((s*.24,0,0)),.018,'rubber')
    e=c+(ex-c).normalized()*.07; tube([c-V((.05,0,0)),e,c+V((.05,0,0))],.006,'steel',.02); cable([e,ex]); return dict(cam=(-3.4,1.3,1.75),at=(0,-.38,1.04),lens=52,flip=-1)
def db_ohp(b,t):
    A=8; pad((0,.0,.44),(.34,.42,.085)); pad((0,.27,.86),(.30,.08,.78),(-A,0,0)); beam((0,-.30,.05),(0,.56,.05),.07,.06); beam((-.27,-.30,.045),(.27,-.30,.045),.06,.05); beam((-.3,.56,.045),(.3,.56,.045),.06,.05); beam((0,.0,.07),(0,.0,.40),.07,.07); beam((0,.44,.07),(0,.31,.72),.055,.05)
    b.torso((0,.09,.575),-A,arch=-1); b.head(-2)
    def f(sd,x):
        b.shoulder(sd,lerp(3,15,t),0); b.leg(sd,(x*.24,-.42,.10),pole=(x*.2,-1,1.2),foot=(x*.2,-1,0)); S=b.J('upperarm_'+sd); g=V((x*lerp(.42,.24,t),S.y-.05,S.z+lerp(.13,.56,t))); b.arm(sd,g,(-x,.12,0),(x*.04,.0,1),(x*1,-.35,-.8)); dumbbell(g,(1,-.12*x,0))
    mir(f); return dict(cam=(-2.3,-3.3,1.55),at=(0,.05,.86),lens=58)
def rdl(b,t):
    L=lerp(4,72,t); hy=lerp(0,.24,t); b.torso((0,hy,lerp(.975,.93,t)),L,arch=3); b.head(lerp(0,52,t)); mir(lambda sd,x:b.leg(sd,(x*.13,.04,.088),pole=(x*.12,-1,0),foot=(x*.1,-1,0)))
    S=b.J('upperarm_l'); z=lerp(S.z-.60,S.z-.60,t); gy=lerp(-.17,-.13,t)
    def f(sd,x):
        b.shoulder(sd,0,2); S=b.J('upperarm_'+sd); D=math.sqrt(max(.01,.60**2-(S.y-gy)**2)); g=V((x*.25,gy,S.z-D)); b.g=g; b.arm(sd,g,(-x,0,0),(V((g.x,g.y,g.z))-S),(x*.6,.8,0))
    mir(f); barbell(V((0,b.g.y,b.g.z)),(1,0,0),((.225,.055),)); return dict(cam=(-3.3,2.3,1.5),at=(0,.02,.80),lens=56,flip=-1)

def tower(y,x=0,w=.2,h=1.55):
    for s in(1,-1): beam((x+s*(w/2+.03),y,.05),(x+s*(w/2+.03),y,h),.045,.06)
    beam((x-w/2-.07,y,h),(x+w/2+.07,y,h),.07,.05); stack((x,y,0),(0,1,0),w=w,d=.12,n=13,used=6,h=h-.05)
def chest_press(b,t):
    A=10; pad((0,.0,.46),(.36,.42,.09)); pad((0,.265,.88),(.32,.09,.76),(-A,0,0)); beam((0,-.30,.05),(0,.80,.05),.08,.07); beam((-.32,-.30,.045),(.32,-.30,.045),.08,.06); beam((-.34,.80,.045),(.34,.80,.045),.08,.06); beam((0,.0,.07),(0,.0,.42),.08,.08); beam((0,.40,.07),(0,.42,1.72),.07,.08); tower(.72)
    beam((0,.42,1.72),(0,.10,1.78),.07,.07); beam((-.46,.10,1.78),(.46,.10,1.78),.06,.06)
    b.torso((0,.085,.595),-A,arch=-2); b.head(-3)
    piv=V((0,.10,1.78))
    def f(sd,x):
        b.shoulder(sd,-3,lerp(-10,8,t)); b.leg(sd,(x*.22,-.44,.10),pole=(x*.2,-1,1.2),foot=(x*.2,-1,0)); S=b.J('upperarm_'+sd)
        y=lerp(S.y-.13,S.y-.50,t); R=1.78-(S.z-.06); z=1.78-math.sqrt(max(.01,(R+.02)**2-(y-.10)**2)) ; g=V((x*lerp(.40,.33,t),y,z)); P=V((x*.46,.10,1.78)); q=V((x*.46,y,z))
        cyl(P-V((.04,0,0)),P+V((.04,0,0)),.05,'dark'); beam(P,q+(q-P).normalized()*.05,.045,.06,up=(0,1,0)); cyl(V((x*.47,y,z)),V((x*.27,y,z)),.018,'rubber')
        b.arm(sd,g,(-x,0,0),(x*.04,-1,.12),(x*1,.25,-.45))
    mir(f); return dict(cam=(-3.2,-2.9,1.75),at=(0,.12,.90),lens=58)
def hack(b,t):
    A=52; u=V((0,math.cos(rad(A)),math.sin(rad(A)))); n=V((0,-math.sin(rad(A)),math.cos(rad(A)))) # up the rails (backwards), and out of the pad toward the lifter
    foot=V((0,-.34,.24)); o=V((0,.06,.30)); s0=lerp(.86,.44,t)
    # plate the feet stand on, square to the rails
    fx=V((1,0,0)); fn=(u*.82+n*.30).normalized(); fu=fx.cross(fn); box(foot,(.72,.46,.03),'dark',R=Matrix((fx,fu,fn)).transposed(),bev=.006); beam((0,-.30,.05),(0,1.18,.05),.09,.07); beam((-.42,-.34,.045),(.42,-.34,.045),.08,.06); beam((-.42,1.18,.045),(.42,1.18,.045),.08,.06); beam((0,-.26,.06),foot-fn*.02,.09,.08)
    base=V((0,.10,.16)); top=base+u*1.62
    for s in(1,-1): cyl(base+fx*s*.30,top+fx*s*.30,.024,'steel'); beam((s*.30,1.12,.05),top+fx*s*.30-u*.06,.06,.06)
    beam(base-fx*.36,base+fx*.36,.06,.06); beam(top-fx*.36,top+fx*.36,.06,.06)
    hip=foot+fn*.03+(u*s0)+n*.13; H=V((0,hip.y,hip.z)); bk=H-n*.135; c=bk+u*.30; pad(c-n*.02,(.34,.78,.085),R=Matrix((fx,u,fx.cross(u))).transposed()); beam(c-n*.09-u*.34,c-n*.09+u*.34,.30,.05); 
    for q in(-.30,.30): beam(c-n*.09+u*q-fx*.36,c-n*.09+u*q+fx*.36,.07,.05)
    b.torso(H,-(90-A),arch=-3); b.head(-(90-A)+22)
    def f(sd,x):
        b.shoulder(sd,2,0); b.leg(sd,foot+fn*.085+V((x*.17,0,0))+fu*(-.10 if fu.y>0 else .10)*-.2,pole=n*1.0+V((x*.35,0,0)),foot=(fu if fu.y<0 else -fu)+V((x*.25,0,0)),up=fn); S=b.J('upperarm_'+sd)
        k=S+u*.085+V((x*-.035,0,0)); pad(k,(.10,.15,.075),R=Matrix((fx,n,fx.cross(n))).transposed()); k2=c+u*.42+fx*x*S.x*x-n*.05; beam(k2,k-n*.03,.04,.04)
        g=S+n*.20+u*-.02+V((x*.05,0,0)); cyl(g-u*.06+n*0,g+u*.06,.017,'rubber'); beam(g-u*.06,g-u*.06-n*.22,.025,.025,'steel'); b.arm(sd,g,u,(n*.5+u*.7),(x*.9,-.1,-.8))
        pk=c-n*.09-u*.30+fx*x*.36; cyl(pk,pk+fx*x*.2,.024,'steel'); plate(pk+fx*x*.07,(1,0,0),.20,.045); plate(pk+fx*x*.12,(1,0,0),.20,.045)
    mir(f); return dict(cam=(-3.5,-2.5,1.75),at=(0,.30,.78),lens=56)
def leg_press(b,t):
    A=45; u=V((0,-math.cos(rad(A)),math.sin(rad(A)))); n=V((0,math.sin(rad(A)),math.cos(rad(A)))); fx=V((1,0,0)); B=48
    ub=V((0,math.cos(rad(B)),math.sin(rad(B)))); nb=V((0,-math.sin(rad(B)),math.cos(rad(B)))); hip=V((0,.30,.36)); 
    c=hip-nb*.135+ub*.34; pad(c,(.40,.80,.09),R=Matrix((fx,ub,fx.cross(ub))).transposed()); sc=hip-V((0,.02,.155)); pad(sc,(.42,.36,.09),(-14,0,0))
    beam((0,-1.05,.05),(0,.98,.05),.09,.07); beam((-.44,.98,.045),(.44,.98,.045),.08,.06); beam((-.44,-1.05,.045),(.44,-1.05,.045),.08,.06); beam((0,.82,.06),c-nb*.05+ub*.1,.07,.07); beam((0,.30,.06),sc-V((0,0,.05)),.07,.07)
    b.torso(hip,-(90-B),arch=-6); b.head(-(90-B)+20)
    r0=V((0,.02,.20)); 
    for s in(1,-1): cyl(r0+fx*s*.36,r0+u*1.66+fx*s*.36,.026,'steel'); beam((s*.36,-1.05,.05),r0+u*1.60+fx*s*.36,.06,.06)
    beam(r0-fx*.4,r0+fx*.4,.06,.06); beam(r0+u*1.66-fx*.4,r0+u*1.66+fx*.4,.06,.06)
    d=lerp(.50,.845,t); P=hip+u*d+n*.10; R=Matrix((fx,n,fx.cross(n))).transposed(); box(P+u*.10,(.66,.58,.03),'dark',R=R,bev=.006); sl=P+u*.20-n*.12; beam(sl-fx*.36,sl+fx*.36,.10,.12); beam(sl,P+u*.115+n*.05,.10,.06)
    def f(sd,x):
        b.shoulder(sd,0,0); b.leg(sd,P+V((x*.15,0,0))-n*.02,pole=n*1.0+V((x*.35,.2,0)),foot=n+V((x*.2,0,0)),up=-u)
        q=hip+V((x*.27,-.10,.04)); cyl(q-V((0,.06,0)),q+V((0,.06,0)),.017,'rubber'); tube([q+V((0,.05,0)),q+V((0,.09,-.02)),V((x*.18,.32,.24))],.013,'steel',.03); S=b.J('upperarm_'+sd); b.arm(sd,q,(0,-1,0),V((x*.01,-.45,-1)),(x*.6,.9,.1))
        pk=sl+fx*x*.36; cyl(pk,pk+fx*x*.24,.024,'steel')
        for k in(.07,.12,.17): plate(pk+fx*x*k,(1,0,0),.225,.045)
    mir(f); return dict(cam=(-3.9,2.3,1.7),at=(0,-.10,.66),lens=54,flip=-1)

def cable_fly(b,t):
    A=8; pad((0,.0,.44),(.34,.42,.085)); pad((0,.27,.86),(.30,.08,.78),(-A,0,0)); beam((0,-.30,.05),(0,.56,.05),.07,.06); beam((-.27,-.30,.045),(.27,-.30,.045),.06,.05); beam((-.3,.56,.045),(.3,.56,.045),.06,.05); beam((0,.0,.07),(0,.0,.40),.07,.07); beam((0,.44,.07),(0,.31,.72),.055,.05)
    b.torso((0,.09,.575),-A,arch=-2); b.head(-3); E={}
    for sd,x in(('l',1),('r',-1)): E[sd]=column((x*1.20,.30,0),facing=(-x,-.25,0),arm_z=1.10,h=2.0)
    def f(sd,x):
        b.shoulder(sd,-3,lerp(-8,12,t)); b.leg(sd,(x*.24,-.42,.10),pole=(x*.2,-1,1.2),foot=(x*.2,-1,0)); S=b.J('upperarm_'+sd); a=rad(lerp(8,98,t)); d=V((x*math.cos(a),-math.sin(a),-.10)).normalized(); g=S+d*.555
        k=t*t*(3-2*t); g.x=g.x*(1-k)+x*.075*k
        f_=(d+V((-x*.35*(1-t),-.35*(1-t),0))).normalized(); e=handle(g,(0,0,1),E[sd]); cable([e,E[sd]]); b.arm(sd,g,(0,0,1),f_,(x*1,.45,-.35))
    mir(f); return dict(cam=(-1.9,-4.2,1.75),at=(0,.05,.90),lens=52)
def oh_ext(b,t):
    ex=column((0,1.12,0),facing=(0,-1,0),arm_z=1.62); L=14; b.torso((0,0,.955),L,arch=3); b.head(10)
    b.leg('l',(.13,-.24,.088),pole=(.2,-1,0),foot=(.1,-1,0)); b.leg('r',(-.13,.26,.10),pole=(-.2,-1,0),foot=(-.12,-1,-.1))
    def f(sd,x):
        b.shoulder(sd,14,2); S=b.J('upperarm_'+sd); ud=V((x*.10,-.42,.90)).normalized(); E=S+ud*.275; a=rad(lerp(122,-26,t)); d=V((0,math.sin(a),math.cos(a))); bx=V((0,math.cos(a),-math.sin(a))); g=E+d*.335; g.x=x*.085; b.arm(sd,g,bx,d,ud*2+V((x*.5,-.6,0))); b.__dict__['g'+sd]=(g,bx)
    mir(f); c=(b.gl[0]+b.gr[0])/2; e=c+(ex-c).normalized()*.26
    for g,bx in(b.gl,b.gr): tube([g-bx*.075,g+bx*.075,g+bx*.10+(e-g)*.35,e],.0125,'rubber',.05); cyl(g-bx*.075,g-bx*.105,.022,'rubber')
    torus(e,(1,0,0),.013,.004,'steel'); cable([e,ex]); return dict(cam=(-3.6,-1.6,1.7),at=(0,.34,1.12),lens=52)
def pullover(b,t):
    ex=column((0,-1.20,0),facing=(0,1,0),arm_z=2.0); L=lerp(38,22,t); b.torso((0,lerp(.20,.12,t),.945),L,arch=4); b.head(lerp(10,12,t)); mir(lambda sd,x:b.leg(sd,(x*.15,.10,.088),pole=(x*.2,-1,0),foot=(x*.15,-1,0)))
    def f(sd,x):
        b.shoulder(sd,lerp(12,-5,t),lerp(4,0,t)); S=b.J('upperarm_'+sd); a=rad(lerp(118,12,t)); d=V((0,-math.sin(a),-math.cos(a))); g=S+d*.585; g.x=x*.20; b.g=g; b.arm(sd,g,(-x,0,0),d,(x*1,lerp(-.1,.6,t),lerp(-.6,0,t)))
    mir(f); g=b.g; c=V((0,g.y,g.z)); cyl(c-V((.34,0,0)),c+V((.34,0,0)),.014,'steel')
    for s in(1,-1): cyl(c+V((s*.13,0,0)),c+V((s*.30,0,0)),.018,'rubber')
    e=c+(ex-c).normalized()*.07; tube([c-V((.05,0,0)),e,c+V((.05,0,0))],.006,'steel',.02); cable([e,ex]); return dict(cam=(-3.2,2.0,1.75),at=(0,-.45,1.04),lens=52,flip=-1)
def rear_fly(b,t):
    pad((0,.10,.50),(.34,.40,.085)); beam((0,.10,.06),(0,.10,.46),.08,.08); beam((0,.46,.05),(0,-.80,.05),.08,.07); beam((-.30,.46,.045),(.30,.46,.045),.08,.06); beam((-.34,-.80,.045),(.34,-.80,.045),.08,.06)
    pad((0,-.105,.98),(.26,.085,.62)); beam((0,-.17,.80),(0,-.46,.80),.06,.06); beam((0,-.46,.06),(0,-.46,1.66),.08,.09); tower(-.74,h=1.5); beam((0,-.46,1.66),(0,.12,1.66),.09,.07); cyl((0,.10,1.60),(0,.10,1.71),.06,'dark')
    b.torso((0,.12,.635),2,arch=5); b.head(0); P=V((0,.10,1.66))
    def f(sd,x):
        b.shoulder(sd,0,lerp(14,-14,t)); b.leg(sd,(x*.22,-.34,.10),pole=(x*.35,-1,1.0),foot=(x*.2,-1,0)); S=b.J('upperarm_'+sd); a=rad(lerp(82,-2,t)); d=V((x*math.cos(a),-math.sin(a),-.03)).normalized(); g=S+d*.575
        q=V((g.x,g.y,1.66)); o=(V((g.x,g.y,0))-V((P.x,P.y,0))).normalized(); beam(P,q+o*.02,.055,.045); beam(q+o*.02-V((0,0,-.02)),V((g.x,g.y,g.z+.07))+o*.02,.045,.045); cyl(g-V((0,0,.075)),g+V((0,0,.10)),.018,'rubber'); b.arm(sd,g,(0,0,1),d,(x*.4,.9*(t>.5)+.1,-.6))
    mir(f); return dict(cam=(-2.5,3.3,1.95),at=(0,-.05,.92),lens=52,flip=-1)
def incline_curl(b,t):
    A=52; ux=V((0,math.cos(rad(A)),math.sin(rad(A)))); n=V((0,-math.sin(rad(A)),math.cos(rad(A)))); seat=V((0,-.12,.46)); hinge=V((0,.10,.47)); hip=V((0,-.005,.60)); c=hinge+ux*.40
    pad(c,(.27,.84,.075),(A,0,0)); pad(seat-V((0,0,.01)),(.31,.34,.075),(9,0,0)); beam((0,-.42,.05),(0,.66,.05),.07,.06); beam((0,-.2,.07),(0,-.02,.40),.06,.06); beam((0,.42,.07),c-n*.05+ux*.05,.055,.05,'steel'); beam((0,-.25,.39),(0,.14,.40),.06,.05); beam(hinge-n*.05-ux*.05,hinge-n*.05+ux*.72,.055,.03)
    beam((-.27,-.42,.045),(.27,-.42,.045),.06,.05); beam((-.33,.66,.045),(.33,.66,.045),.06,.05); b.torso(hip,-(90-A),arch=-3); b.head(-(90-A)+14)
    def f(sd,x):
        b.shoulder(sd,-2,-6); b.leg(sd,(x*.26,-.54,.10),pole=(x*.3,-1,.6),foot=(x*.2,-1,0)); S=b.J('upperarm_'+sd); E=S+V((x*.05,-.01,-.275)); a=rad(lerp(6,132,t)); d=V((x*.10,-math.sin(a),-math.cos(a))).normalized(); g=E+d*.335; g.x=x*max(abs(g.x),.31); b.arm(sd,g,V((x,-.12,0)),d,(x*.35,.9,-.5)); dumbbell(g,(1,-.12*x,0),.066,.12,.075)
    mir(f); return dict(cam=(-3.0,-2.5,1.6),at=(0,.02,.80),lens=62)
def seated_curl(b,t):
    A=-14; hip=V((0,.10,.66)); pad((0,.02,.53),(.40,.46,.09)); pad((0,.315,.94),(.36,.09,.68),(A,0,0)); beam((0,-.10,.05),(0,.75,.05),.08,.07); beam((-.30,-.10,.045),(.30,-.10,.045),.08,.06); beam((-.32,.75,.045),(.32,.75,.045),.08,.06); beam((0,.05,.08),(0,.05,.49),.08,.08); beam((0,.62,.08),(0,.40,.66),.07,.07)
    b.torso(hip,A,arch=-4); b.head(-3); kz=hip.z+.01
    def g(sd,x):
        a=rad(lerp(-8,-104,t)); K=V((x*.115,b.J('thigh_'+sd).y-.44,kz)); d=V((0,-math.cos(a),math.sin(a))); L=(b.rest['foot_'+sd].translation-b.rest['calf_'+sd].translation).length; b.K=K; b.d=d; b.L=L
        b.leg(sd,K+d*L,pole=(0,-1,1.0) if t>.5 else (0,-.05,1),foot=d.cross(V((-1,0,0)))+d*.12,up=-d); b.shoulder(sd,0,0); q=V((x*.275,.0,.70)); cyl(q+V((0,-.065,0)),q+V((0,.065,0)),.017,'rubber'); tube([q+V((0,.06,0)),q+V((0,.10,-.02)),(x*.20,.10,.52)],.013,'steel',.03); b.arm(sd,q,(0,-1,0),(x*.02,-.25,-1),(x*.35,1,.1))
    mir(g); K,d,L=b.K,b.d,b.L; n=d.cross(V((-1,0,0))); piv=V((0,K.y,K.z-.02))
    # the lever: pivot beside the knee, roller behind the heels
    for s in(1,-1): P=piv+V((s*.265,0,0)); cyl(P-V((.03,0,0)),P+V((.03,0,0)),.055,'dark'); beam(P,(s*.20,-.02,.49),.05,.05)
    P=piv+V((.265,0,0)); r=piv+d*(L-.03)+n*.115; beam(P,V((.265,r.y,r.z)),.035,.055,up=n); roller(r-V((.20,0,0)),r+V((.25,0,0)),.055)
    # the pad that holds the thighs down
    h=V((0,K.y+.13,kz+.135)); roller(h-V((.24,0,0)),h+V((.24,0,0)),.055); beam(h+V((.265,0,0)),(.265,K.y+.13,kz-.06),.04,.04); beam((.265,K.y+.13,kz-.06),(.20,-.02,.49),.05,.05)
    for s in(1,-1): beam((s*.13,.75,.05),(s*.13,.75,1.35),.045,.06)
    beam((-.17,.75,1.35),(.17,.75,1.35),.07,.05); stack((0,.75,0),(0,1,0),w=.2,d=.12,n=12,used=6,h=1.3); return dict(cam=(-3.5,-1.6,1.35),at=(0,.02,.70),lens=62)
def stand_calf(b,t):
    top=.16; box((0,-.10,top/2),(.62,.26,top),'dark',bev=.01); beam((0,.40,.05),(0,-.86,.05),.08,.07); beam((-.32,.40,.045),(.32,.40,.045),.08,.06); beam((-.34,-.86,.045),(.34,-.86,.045),.08,.06); tower(-.72,h=1.75,w=.22)
    p=rad(lerp(16,-44,t)); fd=V((0,-math.cos(p),math.sin(p))); u=V((0,math.sin(p),math.cos(p))); B=V((0,-.015,top+.006)); an=B-fd*.125+u*.088
    b.torso((0,an.y-.005,an.z+.884),2,arch=3); b.head(2)
    def f(sd,x):
        b.leg(sd,an+V((x*.115,0,0)),pole=(x*.1,-1,0),foot=fd,up=u); k='ball_'+sd
        if k in b.rest and t>.2: b.setm(k,Matrix.Translation(b.J(k))@b.rest[k].to_3x3().to_4x4())
        b.shoulder(sd,2,0); S=b.J('upperarm_'+sd); q=S+V((x*-.045,.0,.095)); pad(q,(.10,.20,.075)); P=V((x*.155,-.66,1.42)); m=q+V((x*.0,-.06,.05)); cyl(P-V((.04,0,0)),P+V((.04,0,0)),.045,'dark'); beam(P,m,.045,.055); g=S+V((x*.04,-.25,.02)); cyl(g-V((0,0,.065)),g+V((0,0,.10)),.017,'rubber'); b.arm(sd,g,(0,0,1),(0,-1,.25),(x*.9,.2,-.7))
    mir(f); return dict(cam=(-2.9,3.1,1.5),at=(0,-.18,.95),lens=54,flip=-1)
ALL=dict(incline_db=(incline_db,['chest'],['delts','triceps'],1),cs_row=(cs_row,['midback','lats'],['rear','biceps'],1),cable_lateral=(cable_lateral,['side'],['front','traps'],-1),pulldown=(pulldown,['lats'],['biceps','midback','erectors'],1),squat=(squat,['quads'],['glutes','adductors'],1),leg_ext=(leg_ext,['quads'],[],1),
bench=(bench,['chest'],['front','triceps'],1),db_lateral=(db_lateral,['side'],['front','traps'],1),cable_curl=(lambda b,t:curl(b,t,'cable'),['biceps'],['forearms'],1),hammer=(lambda b,t:curl(b,t,'hammer'),['biceps'],['forearms'],1),pushdown=(pushdown,['triceps'],[],1),db_ohp=(db_ohp,['delts','front'],['triceps'],1),rdl=(rdl,['hams'],['glutes','erectors'],1),
chest_press=(chest_press,['chest'],['front','triceps'],1),hack=(hack,['quads'],['glutes'],1),leg_press=(leg_press,['quads'],['glutes'],1),
cable_fly=(cable_fly,['chest'],['front'],1),oh_ext=(oh_ext,['triceps'],[],1),pullover=(pullover,['lats'],[],1),rear_fly=(rear_fly,['rear'],['midback'],1),incline_curl=(incline_curl,['biceps'],[],1),seated_curl=(seated_curl,['hams'],[],1),stand_calf=(stand_calf,['calves'],[],1))
