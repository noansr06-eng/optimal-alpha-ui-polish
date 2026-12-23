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
ALL=dict(incline_db=(incline_db,['chest'],['delts','triceps'],1),cs_row=(cs_row,['midback','lats'],['rear','biceps'],1),cable_lateral=(cable_lateral,['side'],['front','traps'],-1),pulldown=(pulldown,['lats'],['biceps','midback','erectors'],1),squat=(squat,['quads'],['glutes','adductors'],1),leg_ext=(leg_ext,['quads'],[],1))
