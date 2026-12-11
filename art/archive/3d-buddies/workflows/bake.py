import bpy,sys,math
from pathlib import Path
n=sys.argv[-1];root=Path('/tmp/abc-mesh-fix')/n;s=bpy.context.scene;o=next(o for o in s.objects if o.type=='MESH');rig=o.parent;s.frame_set(1)
o.name=n.title()+' | body and continuous foreleg';o['animation_method']='Skeletal idle and volume-preserving foreleg corrective poses';o['geometry_source']='ComfyUI Hunyuan3D body, rebuilt belly and continuous foreleg rings';o['reference']='Original frontal artwork, ImageGen side and greeting references'
bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
uv=o.data.uv_layers.get('Baked coat');o.data.uv_layers.active=uv;uv.active_render=True
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=.96,island_margin=.004);bpy.ops.uv.pack_islands(rotate=True,margin=.003,shape_method='CONCAVE');bpy.ops.object.mode_set(mode='OBJECT')
image=bpy.data.images.new(n.title()+' | 4K coat',width=4096,height=4096,alpha=False)
for mat in o.data.materials:
 node=mat.node_tree.nodes.new('ShaderNodeTexImage');node.image=image;mat.node_tree.nodes.active=node
s.cycles.samples=24;s.render.bake.margin=16;bpy.ops.object.bake(type='COMBINED',pass_filter={'EMIT','DIFFUSE','DIRECT','INDIRECT'})
image.filepath_raw=str(root/'base-color.png');image.file_format='PNG';image.save();image.pack()
# Keep the complete editable source materials and the portable bake in the authoring file.
material=bpy.data.materials.new('Portable 4K coat');material.use_nodes=True;material.use_fake_user=True;nodes=material.node_tree.nodes;nodes.clear();link=material.node_tree.links.new
tex=nodes.new('ShaderNodeTexImage');tex.image=image;uvnode=nodes.new('ShaderNodeUVMap');uvnode.uv_map='Baked coat';link(uvnode.outputs[0],tex.inputs[0]);em=nodes.new('ShaderNodeEmission');link(tex.outputs[0],em.inputs[0]);out=nodes.new('ShaderNodeOutputMaterial');link(em.outputs[0],out.inputs[0])
text=bpy.data.texts.new('Animation controls');text.write('Frames 1–48 contain skeletal head, ear and tail idles. Frames 49–64 contain a raised-paw greeting. Foreleg 01–14 are editable corrective shape keys. Their fixed topology retains the full wrist and paw volume throughout the greeting. The foreleg root stays embedded in the shoulder. Both body and limb are closed surfaces. All reference images and the 4096-pixel color bake are packed. The Portable 4K coat material uses the Baked coat UV map. The GLB contains the same skeletal and morph animation.\n')
for filename in ['direct.py','project.py','validate.py']:
 bpy.data.texts.new('Build reference | '+filename).write((Path('/tmp/abc-mesh-fix')/filename).read_text())
# Store original local Comfy generation provenance and both conditioning images.
exec(Path('/tmp/abc-side-update/packworkflow.py').read_text().split('bpy.context.preferences')[0])
bpy.context.preferences.filepaths.save_version=0;bpy.ops.wm.save_as_mainfile(filepath=str(root/'authoring.blend'),compress=True)
o.data.materials.clear();o.data.materials.append(material)
for poly in o.data.polygons:poly.material_index=0
for layer in list(o.data.uv_layers):
 if layer.name!='Baked coat':o.data.uv_layers.remove(layer)
for attr in list(o.data.color_attributes):o.data.color_attributes.remove(attr)
rig.select_set(True);bpy.context.view_layer.objects.active=rig
bpy.ops.export_scene.gltf(filepath=str(root/(n+'.glb')),export_format='GLB',use_selection=True,export_animations=True,export_skins=True,export_morph=True,export_try_sparse_sk=True,export_animation_mode='SCENE',export_anim_scene_split_object=False,export_image_format='AUTO')
bpy.ops.wm.save_as_mainfile(filepath=str(root/'portable.blend'),compress=True)
s.cycles.samples=8;s.cycles.use_denoising=False;s.render.filepath=str(root)+'/';bpy.ops.render.render(animation=True)
from mathutils import Vector
s.frame_set(1);s.camera.location=(3.8,-2.8,1.35);s.camera.rotation_euler=(Vector((0,0,1))-s.camera.location).to_track_quat('-Z','Y').to_euler();s.render.filepath=str(root/'side.png');bpy.ops.render.render(write_still=True)
s.camera.location=(6,0,1) if n=='lion' else (6*.835,-6*.55,1);s.camera.rotation_euler=(Vector((0,0,1))-s.camera.location).to_track_quat('-Z','Y').to_euler();s.render.filepath=str(root/'profile.png');bpy.ops.render.render(write_still=True)
