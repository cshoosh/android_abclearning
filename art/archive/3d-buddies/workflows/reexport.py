import bpy,sys
from pathlib import Path
n=sys.argv[-1];root=Path('/tmp/abc-mesh-fix')/n;s=bpy.context.scene;s.frame_set(1)
bpy.ops.export_scene.gltf(filepath=str(root/(n+'.glb')),export_format='GLB',use_selection=True,export_animations=True,export_skins=True,export_morph=True,export_try_sparse_sk=True,export_animation_mode='SCENE',export_anim_scene_split_object=False,export_image_format='AUTO')
