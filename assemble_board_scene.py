"""Assemble editable Blender preview of the live 32-tile WebGL board."""
import bpy, math, os
from mathutils import Vector
from math import pi
out=os.path.dirname(os.path.abspath(__file__))
scene=bpy.data.scenes.new('ORBIT QUEST • 32-cell board')
scene.render.engine='BLENDER_EEVEE_NEXT'
scene.render.resolution_x=1600;scene.render.resolution_y=1000;scene.render.resolution_percentage=80
world=bpy.data.worlds.new('Deep space');world.use_nodes=True;world.node_tree.nodes.get('Background').inputs[0].default_value=(.018,.042,.08,1);world.node_tree.nodes.get('Background').inputs[1].default_value=.35;scene.world=world
bpy.context.window.scene=scene
c=bpy.data.collections.new('Orbital board assembly');scene.collection.children.link(c)
def clone_tree(source,parent=None):
 o=source.copy();o.data=source.data;c.objects.link(o);o.parent=parent;o.matrix_parent_inverse.identity();o.matrix_basis=source.matrix_basis.copy()
 for child in source.children:clone_tree(child,o)
 return o
def rgb(h):return tuple(int(h[i:i+2],16)/255 for i in (0,2,4))
def colored(name,hexcol):
 m=bpy.data.materials.new(name);m.diffuse_color=(*rgb(hexcol),1);m.use_nodes=True;n=m.node_tree.nodes.get('Principled BSDF');n.inputs['Base Color'].default_value=m.diffuse_color;n.inputs['Roughness'].default_value=.38;n.inputs['Metallic'].default_value=.23;return m
colors=['358baf','b87944','299b7e','b45047','487db7','a07e44','39899d','5969bb','657889','8d68b6']
mats=[colored('Route • planet '+str(i),h) for i,h in enumerate(colors)]
special={0:'258698',2:'a9d5e4',4:'7864b9',8:'cb9634',10:'a9d5e4',12:'258f9b',16:'367fba',18:'a9d5e4',20:'7864b9',24:'cb9634',26:'a9d5e4',28:'9b4280'}
properties=[1,3,5,6,7,9,11,13,14,15,17,19,21,22,23,25,27,29,30,31]
def rc(i):
 if i<9:return 9,i+1
 if i<17:return 17-i,9
 if i<25:return 1,25-i
 return i-23,1
for i in range(32):
 r,col=rc(i);x=(col-5)*1.8;y=-(r-5)*1.8
 a=clone_tree(bpy.data.objects['kit_tile']);a.name=f'Route tile {i:02d}';a.location=(x,y,0);a.rotation_euler.z=pi/2 if col in (1,9) and r not in (1,9) else 0
 m=colored('Event tile '+str(i),special[i]) if i in special else mats[properties.index(i)%10]
 for o in a.children:
  if o.type=='MESH':
   for slot in o.material_slots:
    if slot.material and 'Tile accent' in slot.material.name:slot.link='OBJECT';slot.material=m
 # place some examples for the art scene
 if i in [0,12,16,28]:
  asset={0:'kit_launch',12:'kit_gate',16:'kit_beacon',28:'kit_gate'}[i];o=clone_tree(bpy.data.objects[asset]);o.location=(x,y+.34,.13);o.scale=(.78,)*3
 elif i in [3,7,9,13,17,22,25,31]:
  p=properties.index(i)%10;lv=1+(i%3);o=clone_tree(bpy.data.objects[f'station_{p}_{lv}']);o.location=(x,y+.3,.13);o.scale=(.47,)*3
for i,(x,y) in enumerate([(-7.2,-7.2),(-3.6,-7.2),(7.2,0),(0,7.2)]):
 o=clone_tree(bpy.data.objects['kit_astronaut']);o.location=(x+.45,y-.1,.14);o.scale=(.66,)*3;o.rotation_euler.z=-pi/4
def meshmat(o,m):o.data.materials.append(m)
def disc(radius,depth,z,m):
 bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=radius,depth=depth,location=(0,0,z));meshmat(bpy.context.object,m)
def sphere(x,y,z,r,m):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,radius=r,location=(x,y,z));o=bpy.context.object;meshmat(o,m)
 for p in o.data.polygons:p.use_smooth=True
def torus(r,z,m):
 bpy.ops.mesh.primitive_torus_add(major_segments=96,minor_segments=4,location=(0,0,z),major_radius=r,minor_radius=.012);meshmat(bpy.context.object,m)
disc(5.65,.12,-.58,colored('Observatory sapphire','0c263c'));orb=colored('Orbit guides','376881');sun=colored('Sun glow','ffb93c');s=sun.node_tree.nodes.get('Principled BSDF');s.inputs['Emission Color'].default_value=(1,.58,.09,1);s.inputs['Emission Strength'].default_value=2
sphere(0,0,.13,.66,sun)
for i,r in enumerate([.96,1.52,2.08,2.63,3.2,3.76,4.36,4.94]):
 torus(r,-.46,orb);a=i*2.12;sphere(r*math.cos(a),r*math.sin(a),-.11,[.13,.18,.21,.17,.38,.31,.24,.24][i],mats[i])
bpy.ops.object.camera_add(location=(-20,-20,27));cam=bpy.context.object;cam.rotation_euler=(Vector((0,0,0))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=25;scene.camera=cam
for loc,power,size,color in [((-9,-10,18),2400,10,(1,.82,.60)),((10,10,12),1700,11,(.48,.74,1))]:
 bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler();o.data.energy=power;o.data.shape='DISK';o.data.size=size;o.data.color=color
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(out,'Orbit-Quest-V5.blend'))
