"""Blender authoring: simplify a ComfyUI reconstruction and skin it for mobile playback."""
import bpy
import math
import sys
import json
import numpy as np
from pathlib import Path
from mathutils import Vector

mode, folder, name, output = sys.argv[sys.argv.index('--')+1:]
if mode == 'rig' and name == 'yak':
    import runpy
    runpy.run_path(str(Path(__file__).with_name('yak.py')),
                   init_globals={'export_path': Path(output) / 'yak.glb'})
    sys.exit(0)
work=Path(folder)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(next((work/'output').glob(name+'_*.glb'))))
obj=max((o for o in bpy.context.scene.objects if o.type=='MESH'),key=lambda o:len(o.data.vertices))
bpy.ops.object.select_all(action='DESELECT');obj.select_set(True);bpy.context.view_layer.objects.active=obj
world=obj.matrix_world.copy();obj.parent=None;obj.matrix_world.identity();obj.data.transform(world)
def positions():
    a=np.zeros(len(obj.data.vertices)*3,dtype='f')
    obj.data.vertices.foreach_get('co',a)
    return a.reshape(-1,3).astype(float)
if mode=='read':
    np.save(work/(name+'-verts.npy'),positions())
    sys.exit(0)
mod=obj.modifiers.new('Mobile silhouette','DECIMATE')
mod.ratio=min(1.,20000/len(obj.data.polygons));bpy.ops.object.modifier_apply(modifier=mod.name)
m=obj.data;v=positions();reg=json.loads((work/(name+'-view.json')).read_text())
frame,side,forward=[np.array(reg[k]) for k in ['frame','side','forward']]
side_pos=v@side-reg['offset']
maps=np.load(work/(name+'-projection.npz'))
depth,mapping,lo,span=[maps[key] for key in ['depth','mapping','lo','span']]
size=depth.shape[0]
def project(points):
    p=points@frame.T
    uv=np.stack([(p[:,0]-lo[0])/span[0],1-(p[:,2]-lo[2])/span[2]],axis=1)
    i,j=np.rint(np.clip(uv,0,1)*(size-1)).astype(int).T
    return mapping[j,i],depth[j,i]-p[:,1]
primary,hidden=project(v)
secondary,hidden_mirror=project(v-2*np.outer(side_pos,side))
for old in list(m.uv_layers):m.uv_layers.remove(old)
long=v@forward
progress=(long-long.min())/np.ptp(long)
height_fraction=(v[:,2]-v[:,2].min())/np.ptp(v[:,2])
# A painted flank swatch covers surfaces that neither source view can see.
patches={'whale':(.46,.60,.46,.69),'alligator':(.52,.66,.44,.59)}
left,right,top,bottom=patches[name]
flank=np.stack([left+(right-left)*(.5+.5*np.sin(progress*7+side_pos*2)),
                bottom-(bottom-top)*height_fraction],axis=1)
polys=np.array([f.vertices[:] for f in m.polygons])
def smooth(t):
    t=np.clip(t,0,1)
    return t*t*(3-2*t)
direct=hidden/span[1];mirror=hidden_mirror/span[1]
# Preserve visible pixels on the face. Blend onto the opposite projection along the spine.
facing=smooth(.5+side_pos/np.ptp(side_pos)*4)
original=smooth(.5+(mirror-direct)*6+(facing-.5)*.38)
original=np.maximum(original,1-smooth((direct-.014)/.064))
occluded=smooth((np.minimum(direct,mirror)-.07)/.2)
screen_x=primary[:,0]*original+secondary[:,0]*(1-original)
stray=(1-smooth((progress-.36)/.2))*(1-smooth((screen_x-.29)/.16))
patch=np.maximum(occluded,stray)
loops=polys.flatten()
for key,uv in [('Front',primary),('Opposite',secondary),('Flank',flank)]:
    uv=np.clip(uv,.001,.999).copy();uv[:,1]=1-uv[:,1]
    layer=m.uv_layers.new(name=key);layer.data.foreach_set('uv',uv[loops].astype('f').ravel())
# Place the head toward Blender -Y (glTF +Z); preserve handedness and the original normals.
right=np.cross([0,0,1],forward)
long=v@forward;ln=(long-long.min())/np.ptp(long);side_sign=np.sign(right@side)
scale={'whale':3.15,'alligator':3.45}[name]/np.ptp(long)
model=np.column_stack([side_pos*side_sign*scale,-(ln-.5)*np.ptp(long)*scale,(v[:,2]-v[:,2].min())*scale])
m.vertices.foreach_set('co',model.astype('f').ravel());m.update()
for f in m.polygons:f.use_smooth=True
mat=bpy.data.materials.new(name+' painted coat');mat.use_nodes=True
nodes=mat.node_tree.nodes;link=mat.node_tree.links.new;nodes.clear()
photo=bpy.data.images.load(str(work/(name+'-coat.jpg')))
def sample(uv):
    coord=nodes.new('ShaderNodeUVMap');coord.uv_map=uv
    tex=nodes.new('ShaderNodeTexImage');tex.image=photo
    link(coord.outputs[0],tex.inputs[0])
    return tex.outputs[0]
def mix(a,b,weight,label):
    attr=m.color_attributes.new(name=label,type='FLOAT_COLOR',domain='POINT')
    attr.data.foreach_set('color',np.column_stack([weight,weight,weight,np.ones(len(weight))]).astype('f').ravel())
    w=nodes.new('ShaderNodeVertexColor');w.layer_name=label
    blend=nodes.new('ShaderNodeMixRGB');link(w.outputs[0],blend.inputs[0]);link(a,blend.inputs[1]);link(b,blend.inputs[2])
    return blend.outputs[0]
emit=nodes.new('ShaderNodeEmission')
link(mix(mix(sample('Opposite'),sample('Front'),original,'Visible'),sample('Flank'),patch,'Hidden'),emit.inputs[0])
link(emit.outputs[0],nodes.new('ShaderNodeOutputMaterial').inputs[0])
m.materials.clear();m.materials.append(mat)
coat=m.uv_layers.new(name='Coat');m.uv_layers.active=coat;coat.active_render=True
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=1.18,island_margin=.005);bpy.ops.object.mode_set(mode='OBJECT')
bake=bpy.data.images.new(name+' atlas',width=1536,height=1536,alpha=False)
target=nodes.new('ShaderNodeTexImage');target.image=bake;nodes.active=target
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=1;scene.render.bake.margin=8
bpy.ops.object.bake(type='EMIT')
bake.file_format='JPEG';bake.filepath_raw=str(work/(name+'-atlas.jpg'));scene.render.image_settings.quality=94;bake.save()
nodes.clear();tex=nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(bake.filepath_raw);tex.image.pack()
shader=nodes.new('ShaderNodeBsdfPrincipled');shader.inputs['Roughness'].default_value=.82
link(tex.outputs[0],shader.inputs['Base Color']);link(shader.outputs[0],nodes.new('ShaderNodeOutputMaterial').inputs[0])
for attr in list(m.color_attributes):m.color_attributes.remove(attr)
for layer in list(m.uv_layers):
    if layer.name!='Coat':m.uv_layers.remove(layer)
obj.name=name.capitalize()
bpy.ops.object.armature_add();rig=bpy.context.object;rig.name=name+'Rig'
bpy.ops.object.mode_set(mode='EDIT');bones=rig.data.edit_bones;bones.remove(bones[0])
def bone(label,head,tail,parent=None):
    b=bones.new(label);b.head=head;b.tail=tail
    if parent:b.parent=bones[parent]
height=model[:,2].max();L=np.ptp(model[:,1]);mid=height*.52
bone('Body',(0,0,mid),(0,-.3,mid))
bone('Head',(0,-L*.17,mid),(0,-L*.40,mid+.09),'Body')
bone('Tail',(0,L*.16,mid),(0,L*.32,mid),'Body')
bone('TailTip',(0,L*.32,mid),(0,L*.48,mid),'Tail')
for sign,tag in [(-1,'L'),(1,'R')]:
    if name=='whale':
        bone('Fin'+tag,(sign*.3,-L*.12,mid),(sign*.72,-L*.10,mid-.25),'Body')
    else:
        for front,tag2 in [(.71,'Fore'),(.3,'Hind')]:
            y=-(front-.5)*L;x=sign*np.max(np.abs(model[:,0]))*.51
            bone(tag2+tag,(x,y,height*.39),(x,y,.08),'Body')
bpy.ops.object.mode_set(mode='OBJECT')
groups={b.name:obj.vertex_groups.new(name=b.name) for b in rig.data.bones}
def ramp(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
tail=1-ramp(.12,.43,ln)
tip=1-ramp(.09,.23,ln)
head=ramp(.57,.83,ln)
weights={'Head':head,'Tail':tail*(1-tip),'TailTip':tail*tip}
legzone=(1-ramp(.18,.46,model[:,2]/height))
for sign,tag in [(-1,'L'),(1,'R')]:
    side_w=ramp(-.03,.06,sign*model[:,0])
    if name=='whale':
        weights['Fin'+tag]=side_w*ramp(.29,.54,abs(model[:,0]))*(1-ramp(.23,.47,model[:,2]/height))*ramp(.35,.54,ln)
    else:
        for front,tag2 in [(.70,'Fore'),(.30,'Hind')]:
            weights[tag2+tag]=side_w*legzone*np.exp(-((ln-front)/.15)**4)
weights['Body']=np.maximum(.004,1-sum(weights.values()))
total=sum(weights.values())
for label,values in weights.items():
    for i in np.flatnonzero(values/total>.0005):
        groups[label].add([int(i)],float(values[i]/total[i]),'REPLACE')
obj.parent=rig;mod=obj.modifiers.new('Friend skeleton','ARMATURE');mod.object=rig
s=bpy.context.scene;s.render.fps=24;rig.animation_data_create()
for clip,end in [('Idle',72),('Walk',32)]:
    action=bpy.data.actions.new(clip);rig.animation_data.action=action
    moving=clip=='Walk'
    for f in range(0,end+1,2):
        t=f/end*math.tau
        for b in rig.pose.bones:
            b.rotation_mode='XYZ';b.rotation_euler=(0,0,0);b.location=(0,0,0)
            if b.name=='Body':b.location.z=(.045 if name=='whale' else .017)*math.sin(t)
            if b.name=='Head':b.rotation_euler.x=(.065 if moving else .03)*math.sin(t)
            if b.name.startswith('Tail'):
                amp=(.32 if moving else .12)*math.sin(t-(.85 if b.name=='TailTip' else 0))
                if name=='whale':b.rotation_euler.x=amp
                else:b.rotation_euler.z=amp
            if b.name.startswith('Fin'):b.rotation_euler.x=(.24 if moving else .10)*math.sin(t+.4)
            if b.name.startswith(('Fore','Hind')) and moving:
                phase=t+(0 if b.name in ['ForeL','HindR'] else math.pi)
                b.rotation_euler.x=.48*math.sin(phase)
            b.keyframe_insert(data_path='rotation_euler',frame=f,group=b.name)
            if b.name=='Body':b.keyframe_insert(data_path='location',frame=f,group=b.name)
    track=rig.animation_data.nla_tracks.new();track.name=clip;track.strips.new(clip,0,action)
    rig.animation_data.action=None;track.mute=True
for tr in rig.animation_data.nla_tracks:tr.mute=False
face = None
if name in ('alligator', 'whale'):
    import runpy
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    sculpt = runpy.run_path(str(Path(__file__).with_name(name + '_face.py')))['sculpt']
    face = sculpt(obj, rig)
bpy.ops.object.select_all(action='DESELECT');rig.select_set(True);obj.select_set(True)
if face is not None:
    face.select_set(True)
s.frame_set(0)
bpy.ops.export_scene.gltf(filepath=str(Path(output)/(name+'.glb')),export_format='GLB',use_selection=True,export_animations=True,export_animation_mode='NLA_TRACKS',export_image_format='JPEG',export_jpeg_quality=92)
