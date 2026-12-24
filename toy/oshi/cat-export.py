from pathlib import Path
import bpy,sys
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=sys.argv[sys.argv.index('--')+1])
bpy.ops.export_scene.gltf(filepath=str(Path('tmp/oshi/cat.glb').resolve()),export_format='GLB')
