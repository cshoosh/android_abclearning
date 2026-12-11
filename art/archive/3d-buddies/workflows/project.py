import bpy,sys,json,numpy as np
from pathlib import Path
n=sys.argv[-1];root=Path('/tmp/abc-mesh-fix')/n;s=bpy.context.scene;o=next(o for o in s.objects if o.type=='MESH');mesh=o.data;s.frame_set(57)
def smooth(u):u=np.clip(u,0,1);return u*u*(3-2*u)
arm_mi=next(i for i,m in enumerate(mesh.materials) if m.name=='Furry foreleg')
arm_ids=set(v for p in mesh.polygons if p.material_index==arm_mi for v in p.vertices)
if n=='rabbit':
 for i,v in enumerate(mesh.vertices):
  x,y,z=v.co
  if i not in arm_ids and .12<x<.44 and y<.15 and .15<z<.32:
   w=smooth((x-.12)/.08)*(1-smooth((x-.34)/.10))*(1-smooth((z-.26)/.06))
   delta=max(0.,.29-z)*float(w)
   for key in mesh.shape_keys.key_blocks:key.data[i].co.z+=delta
bpy.context.view_layer.update()
ob=o.evaluated_get(bpy.context.evaluated_depsgraph_get());xyz=np.array([v.co[:] for v in ob.data.vertices]);x,y,z=xyz.T
if n=='rabbit':
 x=x.copy()
 for order,i in enumerate(sorted(arm_ids)):
  t=(order//64)/98;u=min(1,t/.76);x[i]-=.09*(3*(1-u)*u*u+u*u*u)
pixels=np.column_stack([448*(.5+x/2.15),448*(.5-(z-1)/2.15),np.ones(len(x))]);data=json.loads((root/'texture-registration.json').read_text());coords=pixels@np.array(data['matrix']).T/data['size'];uv=np.column_stack((coords[:,0],1-coords[:,1]));indices=np.array([l.vertex_index for l in mesh.loops]);mesh.uv_layers['Palm coat'].data.foreach_set('uv',uv[indices].astype('f').ravel())
# Register the lowered dorsal side independently from the raised palm side.
rest=np.array([v.co[:] for v in mesh.shape_keys.key_blocks[0].data]);x,y,z=rest.T
pixels=np.column_stack([448*(.5+x/2.15),448*(.5-(z-1)/2.15),np.ones(len(x))]);rd=json.loads((root/'rest-registration.json').read_text());rc=pixels@np.array(rd['matrix']).T/rd['size'];ruv=np.column_stack((rc[:,0],1-rc[:,1]));mesh.uv_layers['Rest coat'].data.foreach_set('uv',ruv[indices].astype('f').ravel())
rest_image=bpy.data.images.load(str(root/'rest-coat.png'));rest_image.pack()
palm_side=mesh.color_attributes['Palm side']
for order,i in enumerate(sorted(arm_ids)):
 t=(order//64)/98;w=float(palm_side.data[i].color[0])*float(smooth((t-.18)/.20));palm_side.data[i].color=(w,w,w,1)
mat=next(m for m in mesh.materials if m.name=='Furry foreleg');mat.node_tree.nodes['Rest coat'].image=rest_image;tex=mat.node_tree.nodes['Palm coat'];tex.image=bpy.data.images.load(str(root/'greeting-coat.png'));tex.image.pack()
# Restore the hidden foreleg contact region with complete belly fur.
rest=np.array([v.co[:] for v in mesh.vertices]);x,y,z=rest.T
uvlayer=mesh.color_attributes.new(name='Chest coordinates',type='FLOAT_COLOR',domain='POINT');uvlayer.data.foreach_set('color',np.column_stack([uv,np.zeros(len(uv)),np.ones(len(uv))]).astype('f').ravel())
factor=smooth((x-(-.03 if n=='lion' else -.21))/.08)*(1-smooth((x-(.25 if n=='lion' else .10))/.12))*(1-smooth((z-(.67 if n=='lion' else .63))/.15))*smooth((z-.10)/.15)*(1-smooth((y+.06)/.20))
factor[list(arm_ids)]=0
attr=mesh.color_attributes.new(name='Repaired chest',type='FLOAT_COLOR',domain='POINT');attr.data.foreach_set('color',np.column_stack([factor]*3+[np.ones(len(factor))]).astype('f').ravel())
for mat in mesh.materials:
 if mat.name=='Furry foreleg':continue
 nodes=mat.node_tree.nodes;link=mat.node_tree.links.new;out=next(k for k in nodes if k.type=='OUTPUT_MATERIAL');previous=out.inputs[0].links[0].from_socket
 uvn=nodes.new('ShaderNodeVertexColor');uvn.layer_name='Chest coordinates';tex=nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(root/'greeting-coat.png'),check_existing=True);tex.image.pack();link(uvn.outputs[0],tex.inputs[0]);em=nodes.new('ShaderNodeEmission');link(tex.outputs[0],em.inputs[0]);mix=nodes.new('ShaderNodeMixShader');col=nodes.new('ShaderNodeVertexColor');col.layer_name=attr.name
 link(col.outputs[0],mix.inputs[0]);link(previous,mix.inputs[1]);link(em.outputs[0],mix.inputs[2]);link(mix.outputs[0],out.inputs[0])
# The visible shoulder root uses the neutral reference, free of a baked raised-arm shadow.
attr=mesh.color_attributes.new(name='Neutral root coordinates',type='FLOAT_COLOR',domain='POINT');attr.data.foreach_set('color',np.column_stack([ruv,np.zeros(len(ruv)),np.ones(len(ruv))]).astype('f').ravel())
x,y,z=rest.T;cx=.16 if n=='lion' else .0
factor=smooth((z-.54)/.10)*(1-smooth((z-.81)/.12))*(1-smooth((np.abs(x-cx)-.14)/.12))*(1-smooth((y+.08)/.22));factor[list(arm_ids)]=0
attr=mesh.color_attributes.new(name='Neutral root coverage',type='FLOAT_COLOR',domain='POINT');attr.data.foreach_set('color',np.column_stack([factor]*3+[np.ones(len(factor))]).astype('f').ravel())
for mat in mesh.materials:
 if mat.name=='Furry foreleg':continue
 nodes=mat.node_tree.nodes;link=mat.node_tree.links.new;out=next(k for k in nodes if k.type=='OUTPUT_MATERIAL');previous=out.inputs[0].links[0].from_socket
 coordinate=nodes.new('ShaderNodeVertexColor');coordinate.layer_name='Neutral root coordinates';tex=nodes.new('ShaderNodeTexImage');tex.image=rest_image;link(coordinate.outputs[0],tex.inputs[0]);em=nodes.new('ShaderNodeEmission');link(tex.outputs[0],em.inputs[0]);coverage=nodes.new('ShaderNodeVertexColor');coverage.layer_name='Neutral root coverage';mix=nodes.new('ShaderNodeMixShader');link(coverage.outputs[0],mix.inputs[0]);link(previous,mix.inputs[1]);link(em.outputs[0],mix.inputs[2]);link(mix.outputs[0],out.inputs[0])
s.frame_set(1);bpy.context.preferences.filepaths.save_version=0;bpy.ops.wm.save_as_mainfile(filepath=str(root/'projected.blend'),compress=True)
for f in [49,51,53,55,57,59,61,63]:
 s.frame_set(f);s.render.filepath=str(root/f'final{f}.png');bpy.ops.render.render(write_still=True)
