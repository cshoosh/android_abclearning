import bpy,sys,math
from pathlib import Path
n=sys.argv[-1];root=Path('/tmp/abc-mesh-fix')/n;bpy.ops.wm.read_factory_settings(use_empty=True);bpy.context.scene.render.fps=16;bpy.ops.import_scene.gltf(filepath=str(root/(n+'.glb')))
s=bpy.context.scene;s.frame_end=64;s.render.fps=16;s.render.engine='CYCLES';s.cycles.samples=8;s.render.resolution_x=s.render.resolution_y=448;s.render.resolution_percentage=100;s.render.film_transparent=True;s.view_settings.view_transform='Standard'
bpy.ops.object.camera_add(location=(0,-6,1));cam=bpy.context.object;cam.rotation_euler=(math.pi/2,0,0);cam.data.type='ORTHO';cam.data.ortho_scale=2.15;s.camera=cam
for f in [1,51,57,64]:
 s.frame_set(f);s.render.filepath=str(root/f'import{f}.png');bpy.ops.render.render(write_still=True)
