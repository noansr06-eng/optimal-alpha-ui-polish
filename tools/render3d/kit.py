# Gym equipment, built to real dimensions (metres) from shared parts.
import bpy,math
from mathutils import Vector as V,Matrix
MT={}
def _o(o,m,smooth=True):
    if m: o.data.materials.clear(); o.data.materials.append(MT[m])
    if smooth and o.type=='MESH':
        for p in o.data.polygons: p.use_smooth=True
    return o
def tube(pts,r=.025,m='frame',bend=.06,cyc=False):
    """Round steel tube through points, with real bends at the corners."""
    pts=[V(p) for p in pts]; P=[]
    for i,p in enumerate(pts):
        if 0<i<len(pts)-1 and bend:
            a=(pts[i-1]-p);b=(pts[i+1]-p);k=min(bend,a.length*.45,b.length*.45); a=p+a.normalized()*k;b=p+b.normalized()*k
            for t in(0,.25,.5,.75,1): P.append(a*(1-t)**2+p*2*t*(1-t)+b*t*t)
        else: P.append(p)
    c=bpy.data.curves.new('tube','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=6; c.use_fill_caps=True; s=c.splines.new('POLY'); s.points.add(len(P)-1)
    for q,p in zip(s.points,P): q.co=(*p,1)
    s.use_smooth=True; o=bpy.data.objects.new('tube',c); bpy.context.collection.objects.link(o); c.materials.append(MT[m]); return o
def box(c,size,m='frame',rot=(0,0,0),bev=.008,seg=3,R=None):
    bpy.ops.mesh.primitive_cube_add(size=1); o=bpy.context.object; o.scale=size; bpy.ops.object.transform_apply(scale=True); 
    o.matrix_world=Matrix.Translation(V(c))@(R.to_4x4() if R else (Matrix.Rotation(math.radians(rot[2]),4,'Z')@Matrix.Rotation(math.radians(rot[1]),4,'Y')@Matrix.Rotation(math.radians(rot[0]),4,'X')))
    b=o.modifiers.new('b','BEVEL'); b.width=min(bev,min(size)*.49); b.segments=seg; n=o.modifiers.new('n','WEIGHTED_NORMAL'); return _o(o,m)
def beam(a,b,w=.06,h=.06,m='frame',up=(0,0,1)):
    """Rectangular steel section from a to b."""
    a,b=V(a),V(b); d=(b-a).normalized(); u=V(up); u=(u-d*u.dot(d)); u=(V((1,0,0))-d*d.x if u.length<.1 else u).normalized(); x=d.cross(u); R=Matrix((x,u,d)).transposed(); return box((a+b)/2,(w,h,(b-a).length),m,R=R,bev=.01)
def pad(c,size,rot=(0,0,0),m='pad',R=None):
    o=box(c,size,m,rot,bev=min(size)*.42,seg=6,R=R); 
    return o
def cyl(a,b,r,m='steel',v=48,bev=.003):
    a,b=V(a),V(b); bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=(b-a).length,vertices=v,location=(a+b)/2); o=bpy.context.object; o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler()
    if bev: x=o.modifiers.new('b','BEVEL'); x.width=bev; x.segments=3; x.limit_method='ANGLE'
    o.modifiers.new('n','WEIGHTED_NORMAL'); return _o(o,m)
def roller(a,b,r=.055): cyl(a,b,r,'pad',bev=.018); d=(V(b)-V(a)).normalized()*.012; cyl(V(a)-d,V(b)+d,.018,'steel')
def plate(c,axis,r=.225,t=.045,m='plate',ring='accent'):
    c,ax=V(c),V(axis).normalized(); h=ax*t/2; cyl(c-h,c+h,r,m,96,.008)
    for s in(1,-1): cyl(c+h*s*.7,c+h*s*1.08,r*.36,'steel',64,.003); torus(c+h*s*1.0,ax,r*.80,.0035,ring)
def torus(c,ax,R,r,m):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=96,minor_segments=10,location=c); o=bpy.context.object; o.rotation_euler=V(ax).to_track_quat('Z','Y').to_euler(); return _o(o,m)
def barbell(c,axis=(1,0,0),plates=((.225,.05),),L=2.2,grip=.66):
    c,a=V(c),V(axis).normalized(); cyl(c-a*L/2*.6,c+a*L/2*.6,.0142,'steel')
    for s in(1,-1):
        cyl(c+a*s*grip,c+a*s*(L/2),.025,'steel'); cyl(c+a*s*(grip-.0),c+a*s*(grip+.03),.038,'steel'); x=grip+.035
        for r,t in plates: plate(c+a*s*(x+t/2),a,r,t); x+=t+.004
        cyl(c+a*s*x,c+a*s*(x+.035),.036,'dark')
def dumbbell(c,axis,r=.075,L=.13,w=.085):
    c,a=V(c),V(axis).normalized(); cyl(c-a*L*.6,c+a*L*.6,.0155,'steel')
    for s in(1,-1):
        bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=w,vertices=6,location=c+a*s*(L/2+w/2)); o=bpy.context.object; o.rotation_euler=a.to_track_quat('Z','Y').to_euler(); b=o.modifiers.new('b','BEVEL'); b.width=.016; b.segments=4; o.modifiers.new('n','WEIGHTED_NORMAL'); _o(o,'rubber'); cyl(c+a*s*(L/2+w*.98),c+a*s*(L/2+w*1.03),r*.5,'accent',48,.002)
def cable(pts): return tube(pts,.0042,'cable',0)
def pulley(c,axis,r=.05): c,a=V(c),V(axis).normalized(); cyl(c-a*.012,c+a*.012,r,'dark',64,.004); torus(c,a,r*.98,.006,'steel'); cyl(c-a*.022,c+a*.022,r*.25,'steel')
def handle(c,axis,to,w=.12):
    """D-handle: grip at c along axis, straps meeting toward 'to'."""
    c,a=V(c),V(axis).normalized(); t=(V(to)-c).normalized(); cyl(c-a*w/2,c+a*w/2,.016,'rubber'); e=c+t*.13; tube([c-a*w/2,c-a*w/2+t*.02,e],.0055,'steel',.02); tube([c+a*w/2,c+a*w/2+t*.02,e],.0055,'steel',.02); torus(e+t*.012,a.cross(t),.013,.004,'steel'); return e+t*.026
def stack(c,facing=(0,-1,0),w=.24,d=.13,n=14,used=5,h=1.95):
    """Weight stack between two guide rods. The loaded plates are lifted by 'lift'."""
    c=V(c); f=V(facing).normalized(); x=V((-f.y,f.x,0)); R=Matrix((x,f,V((0,0,1)))).transposed()
    for s in(1,-1): cyl(c+x*s*w*.34,c+x*s*w*.34+V((0,0,h)),.011,'steel')
    for i in range(n):
        box(c+V((0,0,.12+i*.034)),(w,d,.030),'iron',R=R,bev=.004); 
    box(c+V((0,0,.12+(n-used)*.034))+f*(d/2+.012),(.03,.03,.012),'accent',R=R)
def column(c,facing=(0,-1,0),h=2.15,arm_z=None,w=.30):
    """Cable column: stack in a frame, with a pulley carriage at arm_z. Returns the cable's exit point."""
    c=V(c); f=V(facing).normalized(); x=V((-f.y,f.x,0))
    for s in(1,-1): beam(c+x*s*(w/2+.02)+V((0,0,.05)),c+x*s*(w/2+.02)+V((0,0,h)),.05,.08,up=f)
    beam(c-x*(w/2+.045)+V((0,0,h)),c+x*(w/2+.045)+V((0,0,h)),.09,.06); beam(c-x*(w/2+.1)+V((0,0,.03)),c+x*(w/2+.1)+V((0,0,.03)),.10,.05); beam(c+V((0,0,.03))-f*.1,c+V((0,0,.03))+f*.28,.07,.05)
    stack(c-f*.02,f,used=6,h=h-.06)
    if arm_z is None: return None
    r=c+f*.11; cyl(r+V((0,0,.06)),r+V((0,0,h-.02)),.022,'steel'); z=V((0,0,arm_z)); box(r+z,(.07,.07,.13),'dark',bev=.012); p=r+f*.085+z; beam(r+z+f*.03,p,.045,.03,'dark'); pulley(p,x,.042); return p+f*.03-V((0,0,.02))
def feet(pts,m='rubber'):
    for p in pts: cyl(V(p)-V((0,0,.0)),V(p)+V((0,0,.02)),.04,m)
