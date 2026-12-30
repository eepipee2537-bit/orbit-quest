import bpy, math, os
from mathutils import Vector
from math import pi, sin, cos
OUT=os.path.dirname(os.path.abspath(__file__))
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene
scene.render.engine='BLENDER_WORKBENCH'
scene.render.resolution_x=288;scene.render.resolution_y=288;scene.render.resolution_percentage=100
scene.render.film_transparent=True
scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA'
shade=scene.display.shading; shade.light='STUDIO'; shade.studiolight_rotate_z=0.3;shade.color_type='MATERIAL';shade.show_shadows=True;shade.show_cavity=True;shade.cavity_type='BOTH';shade.curvature_ridge_factor=1.4;shade.curvature_valley_factor=1.1;shade.show_specular_highlight=True;shade.show_object_outline=False
scene.view_settings.view_transform='Standard'
def mat(n,c):
 m=bpy.data.materials.new(n);m.diffuse_color=(*c,1);return m
metal=mat('Ceramic alloy',(.66,.75,.85)); dark=mat('Carbon frame',(.065,.105,.17)); blue=mat('Crew color accents',(.035,.75,.82)); glass=mat('Glass and reactor',(.10,.45,.62)); amber=mat('Beacon',(.95,.57,.12)); silver=mat('Titanium',(.36,.45,.56))
terrain=[mat(n,c) for n,c in [('Mercury graphite',(.31,.29,.25)),('Venus sulphur',(.66,.37,.15)),('Earth basalt',(.20,.37,.31)),('Mars ochre',(.48,.19,.12)),('Jupiter atmosphere',(.52,.35,.24)),('Saturn dust',(.67,.53,.33)),('Uranus ice',(.26,.52,.60)),('Neptune cobalt',(.13,.26,.52)),('Moon dust',(.43,.45,.48)),('Asteroid iron',(.29,.24,.23))]]
def assign(o,m):o.data.materials.append(m);return o
def cube(loc,scale,m,rot=0,bevel=.045):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=(0,0,rot));o=bpy.context.object;o.dimensions=scale;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if bevel:
  mod=o.modifiers.new('Edge bevel','BEVEL');mod.width=bevel;mod.segments=2;mod=o.modifiers.new('Normals','WEIGHTED_NORMAL')
 return assign(o,m)
def cyl(x,y,z,r,d,m,n=24,r2=None):
 bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=r,radius2=r if r2 is None else r2,depth=d,location=(x,y,z));return assign(bpy.context.object,m)
def sph(x,y,z,r,m,scale=(1,1,1),ico=False):
 if ico:bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=r,location=(x,y,z))
 else:bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,radius=r,location=(x,y,z))
 o=bpy.context.object;o.scale=scale
 if not ico:
  for p in o.data.polygons:p.use_smooth=True
 return assign(o,m)
def ring(x,y,z,r,t,m,rot=(0,0,0)):
 bpy.ops.mesh.primitive_torus_add(major_segments=32,minor_segments=8,location=(x,y,z),rotation=rot,major_radius=r,minor_radius=t);return assign(bpy.context.object,m)
def rod(a,b,r,m):
 v=Vector(b)-Vector(a);mid=(Vector(a)+Vector(b))/2;o=cyl(*mid,r,v.length,m,12);o.rotation_euler=v.to_track_quat('Z','Y').to_euler();return o
def panel(x,y,z,angle=0,w=.67,h=.46):
 cube((x,y,z),(w+.08,h+.08,.08),metal,angle);cube((x,y,z+.06),(w,h,.035),glass,angle,.008)
 for j in [-1,0,1]:
  lx=j*w/3;cube((x+lx*cos(angle),y+lx*sin(angle),z+.085),(.018,h,.012),blue,angle,.0)
def tower(x,y,z,h=.85):
 cyl(x,y,z+h/2,.20,h,metal,12);cyl(x,y,z+h-.07,.24,.13,blue,12);sph(x,y,z+h+.05,.13,glass)
def dish(x,y,z,size=.4):
 rod((x,y,z),(x,y,z+.35),.065,metal)
 o=cyl(x,y,z+.43,size,.16,metal,24,r2=size*.45);o.rotation_euler=(.35,0,0)
 sph(x,y-.07,z+.55,size*.36,glass,scale=(1,1,.45));rod((x,y,z+.45),(x,y-.1,z+.86),.028,blue);sph(x,y-.1,z+.86,.055,amber)
def dome(x,y,z,r=.43):
 cyl(x,y,z+.08,r*1.06,.16,metal,32);sph(x,y,z+.20,r,glass,scale=(1,1,.72));ring(x,y,z+.2,r*.85,.055,blue);cyl(x,y,z+.04,r*1.1,.07,dark)
def habitat(x,y,z,l=.7,a=0):
 cube((x,y,z+.24),(l,.43,.46),metal,a);cube((x,y,z+.49),(l*.84,.35,.12),blue,a)
 cube((x+.05*cos(a),y-.235*cos(a),z+.28),(l*.52,.05,.16),glass,a,.02)
def leg(x,y,h=.22):
 cyl(x,y,h/2,.13,h,dark,8);cyl(x,y,.03,.22,.07,silver,8)
# orbital station platform / rocky floating segments
names=['Mercury Solar Observatory','Venus Cloud Shield','Earth Biosphere','Mars Habitat','Jupiter Storm Laboratory','Saturn Ring Relay','Uranus Cryogenic Lab','Neptune Deep Probe','Lunar Mine','Asteroid Refinery']
def base(p,lv):
 rad=1.19
 cyl(0,0,.10,rad,.22,terrain[p],10,r2=1.12);cyl(0,0,.28,1.06,.17,dark,12);cyl(0,0,.385,1.0,.08,silver,12)
 ring(0,0,.43,.94,.048,blue)
 for i in range(6):
  a=i*pi/3;cube((.96*cos(a),.96*sin(a),.43),(.13,.19,.055),amber,a)
 z=.44
 # all levels retain architectural core; higher levels add visually larger modules
 if p==0: # solar telescope and mirror array
  tower(0,0,z,.67);dish(0,0,z+.46,.31);panel(-.62,0,z+.22,pi/2);panel(.62,0,z+.22,pi/2)
  if lv>=2:panel(-.55,.57,z+.48,.75);panel(.55,.57,z+.48,-.75);habitat(0,-.57,z,.62)
  if lv==3: tower(.0,.63,z,1.25);ring(0,.63,z+1.15,.30,.04,blue)
 elif p==1: # shield domes and atmosphere antennas
  dome(0,0,z,.57);tower(.69,.28,z,.50)
  if lv>=2:dome(-.57,-.38,z,.29);dome(.43,-.48,z,.29)
  if lv==3:ring(0,0,z+.65,.67,.055,blue);cyl(0,0,z+1.05,.22,.68,metal,8,r2=.10);sph(0,0,z+1.44,.16,amber)
 elif p==2: # bio domes, green garden
  dome(0,0,z,.51);habitat(0,-.63,z,.56)
  for a in [0,pi]:sph(.65*cos(a),.65*sin(a),z+.19,.20,terrain[2],scale=(1,1,.6))
  if lv>=2:dome(-.59,.47,z,.30);dome(.59,.47,z,.30);rod((-.59,.47,z+.15),(.59,.47,z+.15),.13,silver)
  if lv==3:tower(0,.65,z,1.27);ring(0,.65,z+.94,.27,.045,blue)
 elif p==3: # modular Mars research compound
  habitat(0,0,z,.92);cyl(-.63,.08,z+.30,.22,.6,metal,12);cyl(-.63,.08,z+.64,.25,.09,blue)
  if lv>=2:habitat(.45,.48,z,.72,pi/2);habitat(0,-.62,z,.67);panel(.57,-.56,z+.40,.5)
  if lv==3:tower(-.12,.48,z,1.38);dish(-.12,.48,z+1.05,.30)
 elif p==4: # storm research balloon ring
  cyl(0,0,z+.28,.36,.55,metal,12);sph(0,0,z+.68,.43,glass,scale=(1,1,.74));ring(0,0,z+.66,.43,.07,blue)
  for a in [0,2*pi/3,4*pi/3]:rod((0,0,z+.28),(.66*cos(a),.66*sin(a),z+.52),.08,metal);sph(.66*cos(a),.66*sin(a),z+.52,.15,amber)
  if lv>=2:ring(0,0,z+.95,.63,.055,metal);panel(-.63,0,z+.23,pi/2);panel(.63,0,z+.23,pi/2)
  if lv==3:cyl(0,0,z+1.18,.16,.65,blue,16);dish(0,0,z+1.40,.37)
 elif p==5: # gyroscope orbital relay
  tower(0,0,z,.61);ring(0,0,z+.70,.53,.065,blue,rot=(.85,.4,0));sph(0,0,z+.7,.23,glass)
  if lv>=2:ring(0,0,z+.74,.67,.055,metal,rot=(-.50,.7,0));panel(-.64,-.3,z+.30);panel(.64,.3,z+.30)
  if lv==3:ring(0,0,z+.81,.80,.055,blue,rot=(0,pi/2,.75));tower(0,0,z,.99)
 elif p==6: # cryo cryogenic pillars
  cyl(0,0,z+.32,.38,.64,metal,6,r2=.30);cyl(0,0,z+.78,.30,.35,glass,6,r2=.0)
  for a in [pi/4,pi*1.25]:cyl(.68*cos(a),.68*sin(a),z+.22,.20,.43,blue,6,r2=.13)
  if lv>=2:habitat(0,-.6,z,.72);cyl(.52,.5,z+.43,.24,.86,metal,6,r2=.16)
  if lv==3:cyl(0,0,z+1.19,.25,.67,glass,6,r2=0);ring(0,0,z+.9,.49,.064,blue)
 elif p==7: # hydrokinetic/pressure research
  cyl(0,0,z+.27,.45,.48,metal,16);sph(0,0,z+.53,.42,glass,scale=(1,1,.63));ring(0,0,z+.31,.48,.055,blue)
  for a in [0,pi]:sph(.64*cos(a),0,z+.27,.26,dark);ring(.64*cos(a),0,z+.27,.215,.05,blue,rot=(0,pi/2,0))
  if lv>=2:dome(0,.60,z,.32);panel(0,-.60,z+.35)
  if lv==3:tower(0,.57,z,1.28);ring(0,.57,z+.96,.34,.065,blue)
 elif p==8: # moon excavation
  habitat(0,0,z,.82);cube((.56,.35,z+.13),(.30,.30,.26),dark);rod((.56,.35,z+.26),(.56,.35,z+.77),.07,metal);rod((.56,.35,z+.77),(.18,.35,z+.83),.05,amber)
  if lv>=2:dome(-.58,.46,z,.31);panel(0,-.63,z+.25)
  if lv==3:tower(-.42,-.40,z,1.13);dish(-.42,-.40,z+.92,.33)
 elif p==9: # industrial truss and refining chimneys
  cube((0,0,z+.22),(.85,.65,.42),dark);cyl(-.24,0,z+.65,.22,.57,metal,8);cyl(.24,0,z+.55,.20,.40,blue,8)
  for a in [0,pi]:sph(.67*cos(a),.30,z+.15,.25,terrain[9],ico=True)
  if lv>=2:habitat(0,-.57,z,.83);rod((-.7,.5,z),(.7,.5,z+.8),.065,metal);rod((.7,.5,z),(-.7,.5,z+.8),.065,metal)
  if lv==3:cyl(0,.53,z+.67,.27,1.3,metal,8,r2=.17);ring(0,.53,z+1.05,.25,.06,blue);sph(0,.53,z+1.4,.12,amber)
 # level marking and upgraded landing pads
 for j in range(lv):cube((-.34+j*.33,-.86,.49),(.16,.13,.045),blue)
# camera always fixed; render models in independent collections
bpy.ops.object.camera_add(location=(4.9,-7.0,6.45));cam=bpy.context.object;cam.rotation_euler=(Vector((0,0,.75))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=3.45;scene.camera=cam
cols=[]
os.makedirs(os.path.join(OUT,'renders'),exist_ok=True)
for p in range(10):
 for lv in (1,2,3):
  col=bpy.data.collections.new(f'{p+1:02} {names[p]} • Lv{lv}');scene.collection.children.link(col)
  before=set(bpy.data.objects);base(p,lv)
  objs=set(bpy.data.objects)-before
  for obj in objs:
   for old in list(obj.users_collection):old.objects.unlink(obj)
   col.objects.link(obj)
  cols.append(col)
  for other in cols:other.hide_render=other!=col
  scene.render.filepath=os.path.join(OUT,'renders',f'station-{p}-{lv}.png');bpy.ops.render.render(write_still=True)
  print('RENDERED',p,lv,flush=True)
# Arrange gallery as an editable Blender source
for i,col in enumerate(cols):
 col.hide_render=False
 for obj in col.objects:obj.location.x+=(i//3)*3.4;obj.location.y-=(i%3)*3.4
cam.location=(16,-16,30);cam.rotation_euler=(Vector((15,-3,0))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=36
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT,'Orbit-Quest-Stations.blend'))
