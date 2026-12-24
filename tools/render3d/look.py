import bpy,math
from mathutils import Vector as V
def hexc(h): h=h.lstrip('#'); return tuple(((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2],16)/255 for i in(0,2,4)))+(1,)
SK='#a3a2a9'; HOT='#d9301f'; WARM='#d98676'; CLOTH='#34333b'
def mat(name,col,rough=.5,metal=0,coat=0,bump=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=hexc(col); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.25
    if bump:
        nt=m.node_tree; n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=bump; bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.12; bp.inputs['Distance'].default_value=.002; nt.links.new(n.outputs['Fac'],bp.inputs['Height']); nt.links.new(bp.outputs['Normal'],b.inputs['Normal'])
    return m
def mats():
    M=dict(cloth=mat('cloth',CLOTH,.85,bump=260),shoe=mat('shoe','#f1f0f3',.6),sole=mat('sole','#a9a7ae',.7),
      frame=mat('frame','#4b4a54',.36,coat=.4),dark=mat('dark','#2b2a31',.45,coat=.2),steel=mat('steel','#c9ccca',.22,1),pad=mat('pad','#211f27',.55,bump=180),rubber=mat('rubber','#1b1a20',.7),plate=mat('plate','#2a2930',.5,coat=.15),iron=mat('iron','#5b5a64',.42,.3),accent=mat('accent','#b8a69b',.4,coat=.3),cable=mat('cable','#26252b',.5))
    s=M['skin']=mat('skin',SK,.52); nt=s.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Subsurface Weight'].default_value=.06; b.inputs['Subsurface Radius'].default_value=(.02,.012,.008)
    def at(n): a=nt.nodes.new('ShaderNodeAttribute'); a.attribute_name=n; return a.outputs['Fac']
    def ramp(o,lo,hi):
        r=nt.nodes.new('ShaderNodeMapRange'); r.interpolation_type='SMOOTHSTEP'; r.inputs['From Min'].default_value=lo; r.inputs['From Max'].default_value=hi; nt.links.new(o,r.inputs['Value']); return r.outputs['Result']
    def mix(a,c,f):
        x=nt.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; nt.links.new(f,x.inputs['Factor']); x.inputs[7].default_value=c
        if isinstance(a,tuple): x.inputs[6].default_value=a
        else: nt.links.new(a,x.inputs[6])
        return x.outputs[2]
    k=M['cloth']; ks=k
    c=mix(hexc(SK),hexc(WARM),ramp(at('m2'),.3,.6)); c=mix(c,hexc(HOT),ramp(at('m1'),.32,.6)); nt.links.new(c,b.inputs['Base Color'])
    nt=k.node_tree; b=nt.nodes['Principled BSDF']; c=mix(hexc(CLOTH),hexc('#7a4a46'),ramp(at('m2'),.3,.6)); c=mix(c,hexc('#e8472b'),ramp(at('m1'),.32,.6)); nt.links.new(c,b.inputs['Base Color'])
    return M
def camera(p,t,l=60,ortho=None,shift=(0,0)):
    sc=bpy.context.scene; c=sc.camera
    if not c: c=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); bpy.context.collection.objects.link(c); sc.camera=c
    c.location=p; c.rotation_euler=(V(t)-V(p)).to_track_quat('-Z','Y').to_euler(); c.data.lens=l; c.data.shift_x,c.data.shift_y=shift
def area(n,p,t,e,size,col=(1,1,1)):
    l=bpy.data.lights.new(n,'AREA'); l.energy=e; l.size=size; l.color=col; o=bpy.data.objects.new(n,l); o.location=p; o.rotation_euler=(V(t)-V(p)).to_track_quat('-Z','Y').to_euler(); bpy.context.collection.objects.link(o)
def studio(res=(960,960),samples=64,shadow=True,flip=1):
    sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=samples; sc.cycles.use_denoising=True; sc.cycles.max_bounces=5; sc.render.film_transparent=True; sc.render.resolution_x,sc.render.resolution_y=res; sc.render.image_settings.color_mode='RGBA'
    sc.view_settings.view_transform='Khronos PBR Neutral'; sc.view_settings.exposure=-.35
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.96,.96,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=.42
    area('key',(-2.6*flip,-3.0,3.6),(0,0,1),250,2.2,(1,.985,.96)); area('fill',(3.4*flip,-2.6,1.6),(0,0,.9),80,3,(.95,.97,1)); area('rim',(2.4*flip,3.0,2.9),(0,0,1.1),150,1.4,(1,.98,.95)); area('rim2',(-3*flip,2.4,1.8),(0,0,1),70,1.4,(.95,.97,1))
    if shadow:
        bpy.ops.mesh.primitive_plane_add(size=14,location=(0,0,-.013)); bpy.context.object.is_shadow_catcher=True
def shoot(f): bpy.context.scene.render.filepath=__import__('os').path.abspath(f); bpy.ops.render.render(write_still=True)
