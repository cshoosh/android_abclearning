import bpy,bmesh,sys,math,numpy as np,json
from pathlib import Path
from mathutils import Vector
n=sys.argv[-1];lion=n=='lion';root=Path('/tmp/abc-mesh-fix')/n;s=bpy.context.scene;s.frame_set(1);o=next(o for o in s.objects if o.type=='MESH');rig=o.parent
# Reuse the repaired body and remove the prior limb before adding continuous swept rings.
source=Path('/tmp/abc-mesh-fix/rebuild.py').read_text();prefix=source[source.index('# Remove the detached'):source.index('# Smooth, closed quad rings')]
prefix=prefix.replace('(.325,.30,.28)','(.255,.30,.265)')
exec(prefix)
bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
o.data.remesh_voxel_size=.006;o.data.use_remesh_preserve_attributes=True;bpy.ops.object.voxel_remesh()
bm=bmesh.new();bm.from_mesh(o.data);local=[v for v in bm.verts if .18<v.co.z<(.72 if lion else .66) and abs(v.co.x-(.09 if lion else .02))<.27]
for iteration in range(8):bmesh.ops.smooth_vert(bm,verts=local,factor=.5,use_axis_x=True,use_axis_y=True,use_axis_z=True)
bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(o.data);bm.free()
for p in o.data.polygons:p.use_smooth=True
# Restore the source model's mesh density before storing the corrective poses.
triangles=sum(len(p.vertices)-2 for p in o.data.polygons)
mod=o.modifiers.new('Preserve body silhouette','DECIMATE');mod.ratio=min(1,34000/max(1,triangles));bpy.ops.object.modifier_apply(modifier=mod.name)
body_count=len(o.data.vertices)
def smooth(u):u=np.clip(u,0,1);return u*u*(3-2*u)
anchor=np.array([.17,-.17,.83] if lion else [-.015,-.205,.78]);restw=np.array([.14,-.56,.205] if lion else [-.135,-.595,.195]);highw=np.array([.48,-.52,.93] if lion else [.28,-.57,.875]);nr=99;na=64
profile=np.array([[0,.004,.004],[.06,.105,.115],[.17,.14,.145],[.38,.128,.128],[.60,.11,.11],[.76,.096,.105],[.84,.143,.135],[.91,.148,.125],[.975,.085,.08],[1,.003,.003]])
def section(t,col):
 k=int(np.clip(np.searchsorted(profile[:,0],t)-1,0,len(profile)-2));u=smooth((t-profile[k,0])/(profile[k+1,0]-profile[k,0]));return profile[k,col]*(1-u)+profile[k+1,col]*u
def geometry(lift,wave=0):
 wrist=restw*(1-lift)+highw*lift
 direction=np.array([.02,-.15-.98*math.sin(math.pi*lift),-.98*math.cos(math.pi*lift)]);direction/=np.linalg.norm(direction)
 p0=anchor;p1=anchor+np.array([.015,-.11,-.30]);p2=wrist-.24*direction;p3=wrist
 def curve(t):
  if t<=.76:
   u=t/.76;v=1-u;point=v**3*p0+3*v*v*u*p1+3*v*u*u*p2+u**3*p3;tangent=3*v*v*(p1-p0)+6*v*u*(p2-p1)+3*u*u*(p3-p2)
  else:
   u=(t-.76)/.24;tangent=(p3-p2);tangent/=np.linalg.norm(tangent);point=wrist+u*(.195+.04*lift)*tangent
   point[0]+=.025*wave*u*u
  tangent=Vector(tangent).normalized();front=Vector((0,-1,0));front=(front-tangent*front.dot(tangent)).normalized();right=front.cross(tangent).normalized()
  return point,np.array(right),np.array(front),tangent
 out=[];previous_tangent=None;previous_right=None
 for t in np.linspace(0,1,nr):
  p,unused_right,unused_front,tan=curve(t)
  if previous_tangent is None:
   right=Vector((1,0,0));right=(right-tan*right.dot(tan)).normalized()
  else:right=previous_tangent.rotation_difference(tan)@previous_right
  right=(right-tan*right.dot(tan)).normalized();front=tan.cross(right).normalized();previous_tangent=tan.copy();previous_right=right.copy();right=np.array(right);front=np.array(front)
  rx,ry=section(t,1),section(t,2)
  if t>.76:
   r=math.sqrt(max(.00001,1-((t-.86)/.14)**2));rx=.145*r;ry=.122*r
  if not lion:
   slender=.86+.14*smooth((t-.72)/.14);rx*=slender;ry*=slender
  palm_turn=-1.4023202699 if lion else -1.3167469726
  twist=palm_turn*lift*smooth((t-.30)/.46)
  for i in range(na):
   a=2*math.pi*i/na+twist;out.append(p+rx*math.cos(a)*right+ry*math.sin(a)*front)
 return np.array(out)
verts=geometry(0);faces=[]
for j in range(nr-1):
 for i in range(na):faces.append((j*na+i,j*na+(i+1)%na,(j+1)*na+(i+1)%na,(j+1)*na+i))
faces.extend([tuple(reversed(range(na))),tuple(range((nr-1)*na,nr*na))]);mesh=bpy.data.meshes.new('Foreleg swept topology');mesh.from_pydata(verts.tolist(),[],faces);mesh.update();arm=bpy.data.objects.new('Foreleg',mesh);bpy.context.collection.objects.link(arm);arm.parent=rig
for p in mesh.polygons:p.use_smooth=True
arm.vertex_groups.new(name='Body').add(list(range(len(verts))),1,'REPLACE')
# Two stable anatomical texture sides turn with the wrist.
mat=bpy.data.materials.new('Furry foreleg');mat.use_nodes=True;nodes=mat.node_tree.nodes;nodes.clear();link=mat.node_tree.links.new
front=bpy.data.images.load('/tmp/abc-quality/'+n+'/front.png');front.pack();palm=bpy.data.images.load('/tmp/abc-quality/'+n+'/wave.png');palm.pack()
for name,image in [('Rest coat',front),('Palm coat',palm)]:
 uv=nodes.new('ShaderNodeUVMap');uv.uv_map=name;tex=nodes.new('ShaderNodeTexImage');tex.image=image;tex.extension='EXTEND';link(uv.outputs[0],tex.inputs[0]);tex.name=name
blend=nodes.new('ShaderNodeMixRGB');link(nodes['Rest coat'].outputs[0],blend.inputs[1]);link(nodes['Palm coat'].outputs[0],blend.inputs[2]);col=nodes.new('ShaderNodeVertexColor');col.layer_name='Palm side';link(col.outputs[0],blend.inputs[0]);em=nodes.new('ShaderNodeEmission');link(blend.outputs[0],em.inputs[0]);out=nodes.new('ShaderNodeOutputMaterial');link(em.outputs[0],out.inputs[0]);mesh.materials.append(mat)
ids=np.array([l.vertex_index for l in mesh.loops]);asp=json.loads(Path('/tmp/abc-reference3d',n+'-view.json').read_text())['aspect'];uv=mesh.uv_layers.new(name='Rest coat');uv.data.foreach_set('uv',np.column_stack([verts[:,0]/(2*asp)+.5,verts[:,2]/2])[ids].astype('f').ravel())
u=[];v=[];colors=[]
for j,t in enumerate(np.linspace(0,1,nr)):
 # Root fur near the shoulder, pads at the farthest end of the paw.
 axial=1-t
 marks=np.array([(0,192,204,174),(.10,181,216,177),(.24,176,224,188),(.38,178,230,207),(.60,190,237,232),(.8,199,242,251),(1,218,230,262)] if lion else [(0,116,122,202),(.12,108,130,204),(.3,106,139,215),(.48,111,151,229),(.7,127,170,249),(.9,145,176,264),(1,151,168,268)])
 lo,hi,py=[np.interp(axial,marks[:,0],a) for a in marks[:,1:].T]
 for i in range(na):
  a=2*math.pi*i/na;fraction=(1+math.cos(a))/2;u.append((lo+(hi-lo)*fraction)/350);v.append(1-py/350)
  w=smooth((-math.sin(a)+.18)/.36);colors.append((w,w,w,1))
uv=mesh.uv_layers.new(name='Palm coat');uv.data.foreach_set('uv',np.column_stack([u,v])[ids].astype('f').ravel());attr=mesh.color_attributes.new(name='Palm side',type='FLOAT_COLOR',domain='POINT');attr.data.foreach_set('color',np.array(colors,dtype='f').ravel())
# Keep explicit vertex correspondence across every frame. No remeshing occurs during animation.
bpy.ops.object.select_all(action='DESELECT');o.select_set(True);arm.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.join();o.shape_key_add(name='Basis');assert len(o.data.vertices)==body_count+len(verts)
for f in range(50,64):
 t=(f-49)/15;lift=smooth(t/.34)*(1-smooth((t-.67)/.33));wave=math.sin(2*math.pi*(t-.35)/.48)*smooth((t-.28)/.14)*(1-smooth((t-.66)/.19));key=o.shape_key_add(name=f'Foreleg {f-49:02}')
 positions=geometry(lift,wave)
 for i,pt in enumerate(positions):key.data[body_count+i].co=pt
 for at,val in [(1,0),(f-1,0),(f,1),(f+1,0),(64,0)]:key.value=val;key.keyframe_insert(data_path='value',frame=at)
for name in ['Shoulder','Elbow','Paw']:
 b=rig.pose.bones[name];b.rotation_mode='QUATERNION';b.rotation_quaternion=(1,0,0,0)
 for f in range(1,65):b.keyframe_insert(data_path='rotation_quaternion',frame=f)
mod=o.modifiers.new('Body and idle rig','ARMATURE');mod.object=rig;mod.use_deform_preserve_volume=True
s.frame_set(1);s.render.resolution_x=s.render.resolution_y=448;s.render.resolution_percentage=100;bpy.context.preferences.filepaths.save_version=0;bpy.ops.wm.save_as_mainfile(filepath=str(root/'direct.blend'),compress=True)
for f in [49,51,53,55,57,59,61,63]:
 s.frame_set(f);s.render.filepath=str(root/f'direct{f}.png');bpy.ops.render.render(write_still=True)
