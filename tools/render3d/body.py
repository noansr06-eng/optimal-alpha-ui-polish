# The lifter: MakeHuman base mesh (CC0), shaped, dressed and rigged. Metres, Z up, facing -Y.
import bpy,numpy as np,json,gzip,os,math
from mathutils import Vector as V,Matrix,Quaternion
D=os.environ['MH']
def target(P,name,w):
    for l in gzip.open(D+'targets/'+name+'.target.gz','rt'):
        q=l.split()
        if len(q)==4 and q[0].isdigit(): i=int(q[0]); P[i]+=w*np.array([float(q[1]),float(q[2]),float(q[3])])
def load(female=0.0):
    verts=[];faces=[];groups={};g=''
    for l in open(D+'3dobjs/base.obj'):
        if l.startswith('v '): verts.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('g '): g=l.split()[1]
        elif l.startswith('f '):
            f=[int(x.split('/')[0])-1 for x in l.split()[1:]]
            groups.setdefault(g,[]).append(f)
    P=np.array(verts)
    m=1-female
    for sx,w in(('male',m),('female',female)):
        if w:
            for e in('caucasian','african','asian'): target(P,f'macrodetails/{e}-{sx}-young',w/3)
            target(P,f'macrodetails/universal-{sx}-young-maxmuscle-averageweight',w*1.0)
            target(P,f'macrodetails/universal-{sx}-young-averagemuscle-averageweight',w*.2)
            target(P,f'macrodetails/proportions/{sx}-young-maxmuscle-averageweight-idealproportions',w*.9)
    for n,w in(('torso/torso-muscle-dorsi-incr',.7),('torso/torso-muscle-pectoral-incr',.8),('torso/torso-vshape-incr',.35),('stomach/stomach-tone-incr',.8),('buttocks/buttocks-volume-incr',.25)): target(P,n,w)
    for d in 'lr':
        for n,w in(('arms/%s-upperarm-muscle-incr',.35),('arms/%s-upperarm-shoulder-muscle-incr',.4),('arms/%s-lowerarm-muscle-incr',.5),('legs/%s-upperleg-muscle-incr',.7),('legs/%s-lowerleg-muscle-incr',.6)): target(P,n%d,w)
    # obj is Y up, decimetres, facing +Z
    P=np.stack([P[:,0],-P[:,2],P[:,1]],1)*.1
    return P,groups
def smooth(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)

class Body:
    def __init__(s,female=0.0,h=1.78):
        P,G=load(female); body=G['body']; used=np.unique(np.concatenate([np.array(f) for f in body]))
        z0=P[used,2].min(); k=h/(P[used,2].max()-z0); P=(P-[0,0,z0])*k; s.P=P; s.k=k
        cube=lambda n:P[np.unique(np.concatenate([np.array(f) for f in G[n]]))].mean(0)
        rig=json.load(open(D+'rigs/standard/rig.game_engine.json')); rig=rig.get('bones',rig)
        def pos(q): return cube(q['cube_name']) if q['strategy']=='CUBE' else P[q['vertex_indices']].mean(0) if q['strategy']=='MEAN' else P[q['vertex_index']]
        remap={int(o):n for n,o in enumerate(used)}
        s.eyec=[cube('joint-l-eye'),cube('joint-r-eye')]
        me=bpy.data.meshes.new('body'); me.from_pydata(P[used].tolist(),[],[[remap[i] for i in f] for f in body]); me.update()
        o=s.o=bpy.data.objects.new('body',me); bpy.context.collection.objects.link(o)
        for p in me.polygons: p.use_smooth=True
        W=json.load(open(D+'rigs/standard/weights.game_engine.json'))['weights']
        s.w={}
        for b,l in W.items():
            if not l: continue
            vg=o.vertex_groups.new(name=b); a=np.zeros(len(used))
            for i,w in l:
                if i in remap: vg.add([remap[i]],w,'REPLACE'); a[remap[i]]=w
            s.w[b]=a
        ad=bpy.data.armatures.new('rig'); ao=s.a=bpy.data.objects.new('rig',ad); bpy.context.collection.objects.link(ao)
        bpy.context.view_layer.objects.active=ao; bpy.ops.object.mode_set(mode='EDIT')
        for n,b in rig.items():
            if not isinstance(b,dict) or 'head' not in b: continue
            e=ad.edit_bones.new(n); e.head=pos(b['head']); e.tail=pos(b['tail'])
            if (e.tail-e.head).length<1e-4: e.tail=e.head+V((0,0,.05))
        for n,b in rig.items():
            if n in ad.edit_bones and b.get('parent') in ad.edit_bones: ad.edit_bones[n].parent=ad.edit_bones[b['parent']]
        for e in ad.edit_bones: e.use_connect=False
        bpy.ops.object.mode_set(mode='OBJECT')
        md=o.modifiers.new('rig','ARMATURE'); md.object=ao; md.use_deform_preserve_volume=True
        s.R=P[used]; s.rest={b.name:b.matrix_local.copy() for b in ad.bones}; s.len={b.name:b.length for b in ad.bones}
        s.nrm=np.array([v.normal[:] for v in me.vertices]); s.dressed=[]
    # ---- posing, in world space
    def J(s,n): return s.a.pose.bones[n].head.copy()
    def setm(s,n,M): s.a.pose.bones[n].matrix=M; bpy.context.view_layer.update()
    def aim(s,n,d,hinge_rest=None,hinge=None):
        """Point bone n along d. hinge_rest (a rest-pose axis) is turned as close as possible to hinge."""
        d=V(d).normalized(); r=s.rest[n].to_3x3(); y=r.col[1].normalized()
        if hinge_rest is None: q=y.rotation_difference(d); M=q.to_matrix()@r
        else:
            hr=(V(hinge_rest)-y*V(hinge_rest).dot(y)).normalized(); hw=(V(hinge)-d*V(hinge).dot(d)).normalized()
            A=Matrix((y,hr,y.cross(hr))).transposed(); B=Matrix((d,hw,d.cross(hw))).transposed(); M=B@A.inverted()@r
        s.setm(n,Matrix.Translation(s.J(n))@M.to_4x4())
    def limb(s,a,b,c,tgt,pole,hr):
        """Two-bone IK: a (upper), b (lower), c (end joint) reaches tgt, middle joint toward pole."""
        S=s.J(a); L1=(s.rest[b].translation-s.rest[a].translation).length; L2=(s.rest[c].translation-s.rest[b].translation).length
        T=V(tgt)-S; dist=min(T.length,(L1+L2)*.999); t=T.normalized(); p=V(pole)-t*V(pole).dot(t); p.normalize()
        ca=(L1*L1+dist*dist-L2*L2)/(2*L1*dist); sa=math.sqrt(max(0,1-ca*ca)); K=S+t*(L1*ca)+p*(L1*sa)
        h=t.cross(p) # hinge
        E=S+t*dist; s.aim(a,K-S,hr,h); s.aim(b,E-K,hr,h); return K
    def torso(s,pelvis,lean,arch=0,turn=0,side=0,pelvis_lean=None):
        """pelvis: hip-centre position. lean: degrees the chest tips forward (toward -Y). arch: extension spread over the spine."""
        s.a.pose.bones['Root'].matrix=s.rest['Root']; bpy.context.view_layer.update()
        hip=(s.rest['thigh_l'].translation+s.rest['thigh_r'].translation)/2
        pl=lean+arch if pelvis_lean is None else pelvis_lean
        F=lambda a:Matrix.Rotation(math.radians(a),4,'X')@Matrix.Rotation(math.radians(turn),4,'Z')@Matrix.Rotation(math.radians(side),4,'Y')
        s.setm('pelvis',Matrix.Translation(V(pelvis))@F(pl)@Matrix.Translation(-hip)@s.rest['pelvis'])
        for i,n in enumerate(('spine_01','spine_02','spine_03')):
            a=pl+(lean-pl)*(i+1)/3; s.setm(n,Matrix.Translation(s.J(n))@(F(a).to_3x3()@s.rest[n].to_3x3()).to_4x4())
        s.F=F(lean).to_3x3()
    def head(s,lean,turn=0):
        for n,k in(('neck_01',.5),('head',1)):
            base=math.degrees(math.atan2(-(s.F@V((0,0,1))).y,(s.F@V((0,0,1))).z)); a=base+(lean-base)*k
            s.setm(n,Matrix.Translation(s.J(n))@((Matrix.Rotation(math.radians(turn*k),3,'Z')@Matrix.Rotation(math.radians(a),3,'X'))@s.rest[n].to_3x3()).to_4x4())
    def shoulder(s,side,up=0,fwd=0,extra=None):
        n='clavicle_'+side; sg=1 if side=='l' else -1; r=s.rest[n].to_3x3()
        M=s.F@Matrix.Rotation(math.radians(-sg*up),3,'Y')@Matrix.Rotation(math.radians(-sg*fwd),3,'Z')@r; s.setm(n,Matrix.Translation(s.J(n))@M.to_4x4())
    def leg(s,side,ankle,pole=(0,-1,0),foot=(0,-1,0),up=(0,0,1)):
        k=s.limb('thigh_'+side,'calf_'+side,'foot_'+side,ankle,pole,(-1,0,0))
        # foot frame: rest foot points -Y and stands on Z
        f=V(foot).normalized(); u=(V(up)-f*V(up).dot(f)).normalized(); A=Matrix((V((0,-1,0)),V((0,0,1)),V((0,-1,0)).cross(V((0,0,1))))).transposed(); B=Matrix((f,u,f.cross(u))).transposed()
        s.setm('foot_'+side,Matrix.Translation(s.J('foot_'+side))@(B@A.inverted()@s.rest['foot_'+side].to_3x3()).to_4x4()); return k
    def handframe(s,side):
        w=s.rest['hand_'+side].translation; m=s.rest['middle_01_'+side].translation; i=s.rest['index_01_'+side].translation; p=s.rest['pinky_01_'+side].translation
        f=(m-w).normalized(); k=(i-p); k=(k-f*k.dot(f)).normalized(); return f,k   # fingers direction, pinky->index (the bar axis)
    def arm(s,side,grip,bar,fingers,pole,curl=1.0,depth=.082):
        """grip: centre of what is held; bar: axis it runs along, from little finger to index; fingers: direction the knuckles point from the wrist."""
        f=V(fingers).normalized(); b=V(bar); b=(b-f*b.dot(f)).normalized()
        palm=(f.cross(b) if side=='l' else b.cross(f)) # palm normal, pointing out of the palm
        s.palm=palm; s.f_=f; k=s.k*10/9.3
        wrist=V(grip)-f*depth-palm*.032
        hr=(s.rest['lowerarm_'+side].translation-s.rest['upperarm_'+side].translation).cross(s.rest['hand_'+side].translation-s.rest['lowerarm_'+side].translation)
        s.limb('upperarm_'+side,'lowerarm_'+side,'hand_'+side,wrist,pole,-hr)
        fr,kr=s.handframe(side); A=Matrix((fr,kr,fr.cross(kr))).transposed(); B=Matrix((f,b,f.cross(b))).transposed()
        # half of the forearm twist follows the hand, so the wrist does not candy-wrap
        n='lowerarm_'+side; bb=s.a.pose.bones[n]; cur=bb.matrix.to_3x3(); hm=B@A.inverted()
        want=hm@s.rest[n].to_3x3(); y=cur.col[1].normalized(); wy=want.col[1].normalized(); want=(wy.rotation_difference(y).to_matrix())@want
        q=cur.to_quaternion().slerp(want.to_quaternion(),.6); s.setm(n,Matrix.Translation(bb.head)@q.to_matrix().to_4x4())
        s.setm('hand_'+side,Matrix.Translation(s.J('hand_'+side))@(hm@s.rest['hand_'+side].to_3x3()).to_4x4())
        s.fist(side,b,curl)
    def fist(s,side,b,c=1.0):
        ax=V(b)*(-1 if side=='l' else 1)
        for f in('index','middle','ring','pinky'):
            for i,a in((1,68),(2,82),(3,48)):
                n=f'{f}_0{i}_{side}'; pb=s.a.pose.bones[n]; s.setm(n,Matrix.Translation(pb.head)@Matrix.Rotation(math.radians(a*c),4,ax)@Matrix.Translation(-pb.head)@pb.matrix)
        f=s.f_; p=s.palm; b=V(b)
        for n,d in(('thumb_01',f*.45+p*.75+b*.45),('thumb_02',f*.75+p*.55-b*.25),('thumb_03',f*.45-b*.8+p*.1)):
            n+='_'+side; y=s.a.pose.bones[n]; q=(y.tail-y.head).normalized().rotation_difference(d.normalized()); s.setm(n,Matrix.Translation(y.head)@q.to_matrix().to_4x4()@Matrix.Translation(-y.head)@y.matrix)

# ---- muscles, as soft shapes on the resting body. Each: list of (point a, point b, radius, facing or None, facing limit)
def J0(s,n): return np.array(s.rest[n].translation)
def muscles(s):
    R=s.R; N=s.nrm; ax=np.abs(R[:,0]); A=np.stack([ax,R[:,1],R[:,2]],1); Na=np.stack([np.abs(N[:,0])*np.sign(N[:,0]*np.where(R[:,0]==0,1,np.sign(R[:,0]))),N[:,1],N[:,2]],1)
    sh,el,wr=(J0(s,n) for n in('upperarm_l','lowerarm_l','hand_l')); hp,kn,an=(J0(s,n) for n in('thigh_l','calf_l','foot_l')); nk=J0(s,'neck_01'); s1=J0(s,'spine_01'); s3=J0(s,'spine_03')
    arm=s.w['upperarm_l']+s.w['upperarm_r']; fore=s.w['lowerarm_l']+s.w['lowerarm_r']; th=s.w['thigh_l']+s.w['thigh_r']; ca=s.w['calf_l']+s.w['calf_r']; tr=sum(s.w[k] for k in('spine_01','spine_02','spine_03','clavicle_l','clavicle_r','pelvis')if k in s.w)
    def cap(a,b,r,soft=.35):
        a=np.array(a,float);b=np.array(b,float);d=b-a;t=np.clip(((A-a)@d)/(d@d+1e-9),0,1);q=np.linalg.norm(A-(a+t[:,None]*d),axis=1); return 1-smooth(r*(1-soft),r,q)
    face=lambda d,lo=-.1,hi=.35:smooth(lo,hi,Na@(np.array(d,float)/np.linalg.norm(d)))
    seg=lambda a,b,lo,hi,e=.06:(lambda t:smooth(lo-e,lo+e,t)*(1-smooth(hi-e,hi+e,t)))(((A-a)@(b-a))/((b-a)@(b-a)))
    f=-1; ua=(el-sh)/np.linalg.norm(el-sh); fr=np.array([0,-1,0.]); fr=fr-ua*(fr@ua); fr/=np.linalg.norm(fr); sd=np.cross(ua,fr); sd=sd if sd[0]>0 else -sd
    armw=smooth(.35,.75,arm+.0*fore); legw=smooth(.3,.7,th)
    z=lambda lo,hi,e=.02:smooth(lo-e,lo+e,A[:,2])*(1-smooth(hi-e,hi+e,A[:,2])); x=lambda lo,hi,e=.012:smooth(lo-e,lo+e,ax)*(1-smooth(hi-e,hi+e,ax))
    front=face((0,-1,0),.0,.4); back=face((0,1,0),-.05,.35); H=sh[2]
    M={}
    M['chest']=front*np.maximum(cap((.055,-.12,H-.10),(.11,-.10,H-.085),.088,.22),cap((.04,-.10,H-.045),(.16,-.05,H-.045),.062,.3))*(1-smooth(.45,.8,arm))*x(.006,.4,.006)
    M['delts']=np.maximum(cap(sh+[.012,0,.0],sh+ua*.085+[.01,0,0],.075,.25)*(1-.0),0)*np.maximum(face((1,0,.6),-.35,.1),0)*(1-smooth(.62,.72,((A-sh)@ua)/.2))*smooth(sh[0]-.035,sh[0]-.005,ax)
    M['front']=M['delts']*face((0,-1,.1),.35,.7)*1.0; M['rear']=M['delts']*face((0,1,.1),-.35,.0); M['side']=M['delts']*(1-smooth(.35,.7,Na@np.array([0,1,0.])))*(1-smooth(.72,.97,-(Na@np.array([0,1,0.]))))
    M['biceps']=armw*face(fr,.05,.45)*(lambda t:smooth(.3,.45,t)*(1-smooth(.80,.95,t)))(((A-sh)@(el-sh))/((el-sh)@(el-sh)))
    M['triceps']=armw*face(-fr,-.05,.35)*seg(sh,el,.24,.86)
    M['forearms']=smooth(.4,.8,fore)*seg(el,wr,.05,.72)
    M['traps']=back*np.maximum(cap((.0,.05,nk[2]+.01),(.0,.08,H-.20),.055,.4),cap((.02,.03,nk[2]-.02),(sh[0]-.05,.02,H+.03),.045,.4))
    v=smooth(-.02,.02,(A[:,2]-s1[2]-.05)-np.clip(.12-ax,0,1)*-.0-np.clip(ax-.03,0,.2)*.55)*smooth(-.012,.012,ax-.022-np.clip(A[:,2]-(H-.20),0,1)*.55)
    M['lats']=v*np.maximum(back,face((1,.25,0),.1,.5))*tr*z(s1[2]+.06,H-.075,.03)*smooth(.02,.045,ax-np.clip((s3[2]+.03-A[:,2])*.0,0,1))*(1-smooth(.3,.7,arm))*(1-face((0,-1,0),.15,.5))*smooth(0,.05,ax-.09*np.clip((s1[2]+.17-A[:,2])/.11,0,1)*0)
    M['midback']=back*tr*z(H-.17,H-.01,.025)*(1-smooth(sh[0]-.055,sh[0]-.02,ax))
    M['erectors']=back*tr*z(s1[2]-.06,s1[2]+.17,.03)*x(.006,.055,.01)
    M['abs']=front*tr*z(hp[2]+.06,H-.17,.02)*x(.003,.078,.014)
    M['obliques']=face((1,-.35,0),.25,.6)*tr*z(hp[2]+.10,H-.20,.03)*smooth(.07,.10,ax)
    M['glutes']=np.maximum(back,face((1,.7,0),.35,.7))*cap((.075,.09,hp[2]-.01),(.10,.07,hp[2]+.045),.115,.25)*smooth(.004,.016,ax)
    M['abductors']=face((1,.1,0),.4,.7)*cap((.15,.02,hp[2]+.05),(.15,.02,hp[2]+.0),.075,.4)
    qd=np.array([.25,-1,0])
    tt=((A-hp)@(kn-hp))/((kn-hp)@(kn-hp)); lat=(A[:,0]-(hp[0]+(kn[0]-hp[0])*tt))
    M['quads']=legw*face(qd,-.05,.35)*smooth(.1,.2,tt)*(1-smooth(-.025,.025,tt-.86-np.abs(lat+.012)*1.6+.04))
    M['hams']=legw*face((-.05,1,0),.05,.4)*seg(hp,kn,.26,.92)
    M['adductors']=legw*face((-1,-.1,0),.35,.7)*seg(hp,kn,.08,.6)
    M['calves']=smooth(.3,.7,ca)*face((0,1,0),-.05,.35)*seg(kn,an,.06,.60)
    return {k:np.clip(v,0,1) for k,v in M.items()}
# Definition: bellies stand out a little and the lines between them sink. Then the look.
def finish(s,primary=(),second=(),mats=None):
    M=s.M=muscles(s); me=s.o.data; R=s.R.copy(); N=s.nrm
    amp={'chest':.006,'delts':.006,'biceps':.005,'triceps':.004,'lats':.006,'midback':.003,'traps':.004,'erectors':.006,'abs':.004,'glutes':.004,'quads':.006,'hams':.006,'calves':.006,'forearms':.002}
    for k,a in amp.items(): R+=N*(np.clip(M[k],0,1)**.7*a)[:,None]
    ax=np.abs(R[:,0]); H=J0(s,'upperarm_l')[2]; hz=J0(s,'thigh_l')[2]
    fr=np.clip(-N[:,1],0,1)
    R-=N*(fr*M['abs']*sum(np.exp(-((R[:,2]-(hz+.13+i*.072))/.007)**2) for i in range(4))*.0045)[:,None]
    # calm the face and hide the eye openings: this is a figure, not a portrait
    me.vertices.foreach_set('co',R.ravel()); me.update()
    E=np.array([e.vertices[:] for e in me.edges]); hw=s.w['head']*smooth(.0,.02,R[:,2]-(J0(s,'head')[2]-.02)); 
    def lap(X,w,n):
        for _ in range(n):
            S=np.zeros_like(X); c=np.zeros(len(X)); np.add.at(S,E[:,0],X[E[:,1]]); np.add.at(S,E[:,1],X[E[:,0]]); np.add.at(c,E[:,0],1); np.add.at(c,E[:,1],1); X=X+(S/np.maximum(c,1)[:,None]-X)*w[:,None]*.6
        return X
    for e in s.eyec: near=np.linalg.norm(R-e-[0,-.006,0],axis=1)<.0245; R=lap(R,near.astype(float)*1.6,160)
    ear=smooth(.072,.08,np.abs(R[:,0]))*hw; R=lap(R,hw*(1-ear)*smooth(.0,.03,-R[:,1]-.02),14)
    me.vertices.foreach_set('co',R.ravel()); me.update()
    def soft(v,n=4):
        v=v[:,None]
        return lap(v,np.ones(len(v)),n)[:,0]
    for nm,l in(('m1',primary),('m2',second)):
        a=me.attributes.new(nm,'FLOAT','POINT'); a.data.foreach_set('value',soft(np.max([M[k] for k in l],0)*(smooth(-.01,.01,s.R[:,0]*s.only) if getattr(s,'only',0) else 1) if l else np.zeros(len(R))).astype('f4'))
    s.cloth(R,N,lap,mats)
    import bmesh; bm=bmesh.new(); bm.from_mesh(me); fw=s.w['foot_l']+s.w['ball_l']+s.w['foot_r']+s.w['ball_r']; az=J0(s,'foot_l')[2]; bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z<az+.01 and fw[v.index]>.3],context='VERTS'); bm.to_mesh(me); bm.free()
    sb=s.o.modifiers.new('ss','SUBSURF'); sb.levels=sb.render_levels=2
    if mats: me.materials.append(mats['skin'])
def eyes(s):
    import bmesh
    b=bmesh.new(); b.from_mesh(s.o.data); hz=J0(s,'head')[2]; seen=set()
    for e in [e for e in b.edges if e.is_boundary]:
        if e in seen or e.verts[0].co.z<hz: continue
        loop=[e]; seen.add(e); v=e.verts[1]
        while 1:
            n=[x for x in v.link_edges if x.is_boundary and x not in seen]
            if not n: break
            seen.add(n[0]); loop.append(n[0]); v=n[0].other_vert(v)
        try: bmesh.ops.contextual_create(b,geom=loop)
        except Exception: pass
    b.to_mesh(s.o.data); b.free()
def cloth(s,R,N,lap,mats):
    hz=J0(s,'thigh_l')[2]; kn=J0(s,'calf_l')[2]; an=J0(s,'foot_l')
    legs=s.w['thigh_l']+s.w['thigh_r']; hem=hz-(hz-kn)*.42; top=hz+.115
    arm=sum(s.w[k] for k in s.w if any(q in k for q in('arm','hand','thumb','index','middle','ring','pinky')))
    def shell(name,keep,off,sm,mat,thick=.004,edge=None):
        me=s.o.data; ok=keep; fs=[p.vertices[:] for p in me.polygons if all(ok[i] for i in p.vertices)]; ids=sorted({i for f in fs for i in f}); mp={i:n for n,i in enumerate(ids)}
        X=R+N*off[:,None]; X=lap(X,keep.astype(float)*1.0,sm)+0
        if edge: X=edge(X,fs)
        m=bpy.data.meshes.new(name); m.from_pydata(X[ids].tolist(),[],[[mp[i] for i in f] for f in fs]); m.update(); o=bpy.data.objects.new(name,m); bpy.context.collection.objects.link(o)
        for p in m.polygons: p.use_smooth=True
        for b,a in s.w.items():
            q=[(mp[i],a[i]) for i in ids if a[i]>1e-4]
            if q:
                vg=o.vertex_groups.new(name=b)
                for i,w in q: vg.add([i],w,'REPLACE')
        md=o.modifiers.new('rig','ARMATURE'); md.object=s.a; md.use_deform_preserve_volume=True
        so=o.modifiers.new('so','SOLIDIFY'); so.thickness=thick; so.offset=1; sb=o.modifiers.new('ss','SUBSURF'); sb.levels=sb.render_levels=2
        for nm in('m1','m2'):
            q=np.zeros(len(me.vertices),'f4'); me.attributes[nm].data.foreach_get('value',q); at=m.attributes.new(nm,'FLOAT','POINT'); at.data.foreach_set('value',q[ids])
        if mat: m.materials.append(mat)
        return o,ids
    z=R[:,2]; k=(z<top)&(z>hem)&(arm<.3)
    def even(X,fs):
        c={}
        for f in fs:
            for i in range(len(f)):
                e=tuple(sorted((f[i],f[i-1]))); c[e]=c.get(e,0)+1
        rim={i for e,n in c.items() if n==1 for i in e}
        for i in rim: X[i,2]=top if X[i,2]>hz else hem+(.015 if abs(X[i,0])>.12 else 0)
        return X
    lower=1-smooth(hem,hz-.02,z)
    s.shorts,_=shell('shorts',k,.011+.014*lower,8,mats and mats['cloth'],edge=even)
    # shoes: a trainer lofted around the foot
    for d,sg in(('l',1),('r',-1)):
        w=s.w['foot_'+d]+s.w['ball_'+d]; F=s.R[(w>.6)&(s.R[:,2]<an[2])]; ank=np.array(s.rest['foot_'+d].translation); toe=np.array(s.rest['ball_'+d].translation); dr=(toe-ank)*[1,1,0]; dr/=np.linalg.norm(dr); sd=np.array([-dr[1],dr[0],0]); 
        t=(F-ank)@dr; q=(F-ank)@sd; L0,L1=t.min()-.012,t.max()+.014
        prof=[(0,.55,.055),(.02,.78,.072),(.07,.95,.088),(.16,1.0,.098),(.27,.98,.100),(.38,.94,.092),(.5,.98,.078),(.62,1.06,.066),(.74,1.10,.056),(.85,1.03,.048),(.93,.84,.041),(.98,.55,.034),(1,.3,.03)]
        def loft(name,lo,hiof,grow,mat):
            K=20; vs=[];fs=[]
            for u,wd,h in prof:
                tt=L0-grow+(L1-L0+2*grow)*u; sel=F[np.abs(t-tt)<.03]; qq=(sel-ank)@sd if len(sel)>4 else q; mid=(qq.min()+qq.max())/2 if u<.9 else (q[t>L1-.06].min()+q[t>L1-.06].max())/2; hw=(.041+grow)*wd; hh=hiof(h)
                for k in range(K):
                    a=2*math.pi*k/K; c,sn=math.cos(a),math.sin(a); p=2.6; r=(abs(c)**p+abs(sn)**p)**(-1/p); top=sn>0
                    vs.append(tuple(ank*[1,1,0]+dr*tt+sd*(mid+hw*c*r*(1-.22*max(0,sn) if top else 1))+np.array([0,0,lo+(hh-lo)*(.5+.5*sn*r)])))
            n=len(prof)
            for a in range(n-1):
                for k in range(K): fs.append([a*K+k,a*K+(k+1)%K,(a+1)*K+(k+1)%K,(a+1)*K+k])
            fs+= [list(range(K))[::-1],[(n-1)*K+k for k in range(K)]]
            m=bpy.data.meshes.new(name); m.from_pydata(vs,[],fs); m.update(); o=bpy.data.objects.new(name,m); bpy.context.collection.objects.link(o)
            X=np.array(vs); bt=(toe-ank)@dr; wb=smooth(bt-.02,bt+.025,(X-ank)@dr)
            for nm,ww in(('foot_'+d,1-wb),('ball_'+d,wb)):
                vg=o.vertex_groups.new(name=nm)
                for i2,x in enumerate(ww): vg.add([i2],float(x),'REPLACE')
            md=o.modifiers.new('rig','ARMATURE'); md.object=s.a; sb=o.modifiers.new('ss','SUBSURF'); sb.levels=sb.render_levels=2
            for p in m.polygons: p.use_smooth=True
            bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); o.select_set(False)
            if mat: m.materials.append(mat)
        loft('shoe_'+d,.008,lambda h:h,.0,mats and mats['shoe']); loft('sole_'+d,-.013,lambda h:.020+h*.07,.006,mats and mats['sole'])
        # a sock above the shoe
        def low(X,fs): return X
    zz=R[:,2]; k=(zz<an[2]+.055)&(zz>an[2]-.02)&(arm<.1); s.sock=shell('sock',k,.0045+0*zz,3,mats and mats['shoe'],.002)
Body.eyes=eyes; Body.finish=finish; Body.cloth=cloth
