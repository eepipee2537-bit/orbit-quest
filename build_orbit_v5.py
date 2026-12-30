"""ORBIT QUEST: editable Blender asset kit and glTF exports.
Run: blender -b models/Orbit-Quest-Stations.blend --python v5/build_orbit_v5.py
"""
import bpy, math, os, sys
from mathutils import Vector, Matrix
from math import pi, sin, cos
OUT=os.path.dirname(os.path.abspath(__file__))
bpy.context.scene.render.engine='BLENDER_EEVEE_NEXT'
# Original station models: 10 planets x 3 upgrades, all geometry remains editable.
scene=bpy.context.scene
for obj in list(bpy.data.objects):
 if obj.type in ('CAMERA','LIGHT'): bpy.data.objects.remove(obj,do_unlink=True)
for mat in bpy.data.materials:
 if not mat.use_nodes:
  mat.use_nodes=True
  p=mat.node_tree.nodes.get('Principled BSDF')
  if p:
   c=mat.diffuse_color[:]; p.inputs['Base Color'].default_value=c
   p.inputs['Roughness'].default_value=.38
   p.inputs['Metallic'].default_value=.35 if 'alloy' in mat.name.lower() or 'titanium' in mat.name.lower() else .1
   if 'Crew color' in mat.name:
    p.inputs['Emission Color'].default_value=c
    p.inputs['Emission Strength'].default_value=.17
def newmat(name,c,metal=0,rough=.42,em=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True;b=m.node_tree.nodes.get('Principled BSDF');b.inputs['Base Color'].default_value=(*c,1);b.inputs['Metallic'].default_value=metal;b.inputs['Roughness'].default_value=rough
 if em:b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=em
 return m
hull=newmat('Graphite hull',(.065,.105,.16),.62,.36)
edge=newmat('Brushed titanium rail',(.29,.43,.51),.69,.29)
plate=newmat('Tile accent • replace at runtime',(.14,.52,.68),.18,.34)
trim=newmat('Ice blue emissive trim',(.10,.66,.78),.35,.3,.7)
dark=newmat('Inset carbon',(.025,.05,.075),.28,.48)
white=newmat('Astronaut ceramic',(.85,.91,.95),.22,.34)
accent=newmat('Crew color suit',(.08,.66,.82),.20,.35)
visor=newmat('Helmet gold visor',(.22,.37,.48),.65,.17)
gold=newmat('Amber beacon',(.95,.52,.10),.25,.36,.35)
rubber=newmat('Flexible joints',(.055,.08,.11),.1,.6)
def mat(o,m):o.data.materials.append(m);return o
def cube(n,loc,dim,m,bevel=.04):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=n;o.dimensions=dim;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if bevel:mod=o.modifiers.new('Machined rounded edges','BEVEL');mod.width=bevel;mod.segments=2;o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
 return mat(o,m)
def cyl(n,loc,r,d,m,vertices=24,r2=None):
 bpy.ops.mesh.primitive_cone_add(vertices=vertices,radius1=r,radius2=r if r2 is None else r2,depth=d,location=loc);o=bpy.context.object;o.name=n;return mat(o,m)
def sph(n,loc,r,m,scale=(1,1,1)):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,radius=r,location=loc);o=bpy.context.object;o.name=n;o.scale=scale
 for p in o.data.polygons:p.use_smooth=True
 return mat(o,m)
def torus(n,loc,r,t,m,rot=(0,0,0)):
 bpy.ops.mesh.primitive_torus_add(major_segments=32,minor_segments=8,location=loc,rotation=rot,major_radius=r,minor_radius=t);o=bpy.context.object;o.name=n;return mat(o,m)
def empty(n,loc=(0,0,0)):
 o=bpy.data.objects.new(n,None);scene.collection.objects.link(o);o.location=loc;return o
def reparent(o,p):
 w=o.matrix_world.copy();o.parent=p;o.matrix_world=w
def group(n,origin,make):
 before=set(bpy.data.objects);make();objects=[o for o in bpy.data.objects if o not in before];p=empty(n,origin)
 bpy.context.view_layer.update()
 for o in objects:reparent(o,p)
 return p
# Convert each original gallery collection to a named prefabricated root.
roots=[]
for i,col in enumerate([c for c in scene.collection.children if 'Lv' in c.name]):
 # collection naming from original project: 01 ... • Lv1
 p=int(col.name[:2])-1;lv=int(col.name.rsplit('Lv',1)[1])
 origin=((p)*3.4,-(lv-1)*3.4,0)
 root=empty(f'station_{p}_{lv}',origin);roots.append(root);bpy.context.view_layer.update()
 for o in list(col.objects):
  if o.type=='MESH':reparent(o,root)
 col.hide_render=False
# New board kit: beveled actual solid deck, central inset plate, slotted hull, alloy rails.
# Objects use the same local origin and are arranged in the editable source.
def make_tile():
 x,y=0,12
 cube('Deep interlocking deck chassis',(x,y,-.29),(1.78,1.78,.48),hull,.075)
 cube('Titanium edging',(x,y,-.055),(1.8,1.8,.15),edge,.055)
 cube('Inlaid colored tile',(x,y,.055),(1.67,1.67,.12),plate,.075)
 for side in [-1,1]:
  cube('Recessed face panel',(x+side*.889,y,-.28),(.027,1.27,.23),dark,.025)
  cube('Recessed face panel',(x,y+side*.889,-.28),(1.27,.027,.23),dark,.025)
  for t in [-.48,.48]:
   cube('Hull ventilation',(x+side*.91,y+t,-.27),(.028,.19,.12),edge,.008)
   cube('Hull ventilation',(x+t,y+side*.91,-.27),(.19,.028,.12),edge,.008)
  for t in [-.59,.59]:
   cube('Edge lighting',(x+side*.77,y+t,.122),(.06,.3,.018),trim,.008)
   cube('Edge lighting',(x+t,y+side*.77,.122),(.3,.06,.018),trim,.008)
 for a in [-1,1]:
  for b in [-1,1]:cyl('Mount point',(x+a*.72,y+b*.72,.12),.035,.018,edge,12)
kitTile=group('kit_tile',(0,12,0),make_tile);roots.append(kitTile)
# Launch pad with a crisp platform, rocket and navigation beacon.
def make_launch():
 x,y=3,12
 cyl('Launch plate',(x,y,.07),.55,.14,edge,32);cyl('Top pad',(x,y,.155),.48,.04,dark,32)
 torus('Launch locator ring',(x,y,.19),.41,.025,trim)
 cyl('Rocket booster',(x,y,.42),.13,.44,white,24,r2=.16)
 cyl('Nose cone',(x,y,.76),.13,.28,accent,24,r2=.005)
 sph('Rocket viewport',(x,y-.12,.47),.075,visor,scale=(1,.34,1))
 for a in range(3):
  z=a*2*pi/3; o=cube('Rocket fin',(x+.16*cos(z),y+.16*sin(z),.31),(.20,.065,.22),accent,.025);o.rotation_euler.z=z
kitLaunch=group('kit_launch',(3,12,0),make_launch);roots.append(kitLaunch)
# Gateway: a tilted ring on tripod, distinctive sci-fi event model
def make_gate():
 x,y=6,12
 cyl('Gate foundation',(x,y,.07),.45,.14,hull,16)
 torus('Jump gate outer',(x,y,.54),.37,.07,edge,(pi/2,0,0))
 torus('Jump gate glow',(x,y-.02,.54),.31,.027,trim,(pi/2,0,0))
 for t in [-.35,.35]:cube('Gate supports',(x+t,y,.29),(.13,.18,.42),edge,.03)
kitGate=group('kit_gate',(6,12,0),make_gate);roots.append(kitGate)
def make_beacon():
 x,y=9,12
 cyl('Transmit base',(x,y,.10),.40,.20,hull,12);cyl('Control column',(x,y,.36),.15,.44,white,12)
 torus('Frequency coil',(x,y,.38),.22,.04,trim)
 sph('Signal light',(x,y,.66),.16,gold);cyl('Antenna',(x,y,.86),.035,.25,edge,12)
kitBeacon=group('kit_beacon',(9,12,0),make_beacon);roots.append(kitBeacon)
# Astronaut: separate joints retain pivots for animation in Three.js.
X,Y=12,12
astro=empty('kit_astronaut',(X,Y,0));roots.append(astro)
def core():
 cyl('Boot collar',(X,Y,.35),.20,.12,rubber,18)
 sph('Torso',(X,Y,.54),.25,white,scale=(.84,.68,1.05))
 cube('Life support',(X,Y+.18,.55),(.32,.16,.37),dark,.05)
 cube('Crew chest panel',(X,Y-.18,.56),(.20,.055,.17),accent,.022)
 cube('Control display',(X,Y-.216,.57),(.11,.018,.073),visor,.01)
 torus('Crew collar',(X,Y,.75),.17,.037,accent)
 sph('Helmet',(X,Y,.97),.255,white,scale=(1,.95,.94))
 sph('Face shield',(X,Y-.135,.97),.22,visor,scale=(1,.51,.75))
 sph('Earpiece L',(X-.23,Y,.97),.075,accent,scale=(.6,1,1));sph('Earpiece R',(X+.23,Y,.97),.075,accent,scale=(.6,1,1))
g=group('astro_core',(X,Y,0),core);reparent(g,astro)
for side,suffix in [(-1,'L'),(1,'R')]:
 def arm(side=side):
  x=X+side*.25
  sph('Shoulder',(x,Y,.65),.11,accent);sph('Upper arm',(x+side*.045,Y,.52),.10,white,scale=(.85,.88,1.42));sph('Glove',(x+side*.075,Y-.012,.38),.093,accent)
 p=group('astro_arm_'+suffix,(X+side*.25,Y,.65),arm);reparent(p,astro)
 def leg(side=side):
  x=X+side*.115
  sph('Thigh',(x,Y,.26),.115,white,scale=(.87,.9,1.25));sph('Knee',(x,Y-.03,.17),.087,rubber)
  cube('Crew boot',(x,Y-.035,.065),(.19,.27,.13),accent,.04)
 p=group('astro_leg_'+suffix,(X+side*.115,Y,.36),leg);reparent(p,astro)
# Add a small navigation deck mock-up in the editable source, separate from exported kit.
# Export only roots and their descendants, all station variants and all kit modules.
for o in bpy.context.selected_objects:o.select_set(False)
def selecttree(o):
 o.select_set(True)
 for q in o.children:selecttree(q)
for r in roots:selecttree(r)
print('ROOTS',len(roots),[r.name for r in roots],flush=True)
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,'OrbitQuest3D.glb'),export_format='GLB',use_selection=True,export_apply=True,export_texcoords=True,export_normals=True,export_materials='EXPORT',export_yup=True)
# Save source with camera looking at the entire gallery
bpy.ops.object.camera_add(location=(16,-19,31));cam=bpy.context.object;cam.rotation_euler=(Vector((15,1,0))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=39;scene.camera=cam
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT,'Orbit-Quest-V5.blend'))
