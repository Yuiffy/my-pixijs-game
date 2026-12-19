import bpy, math, os, json
from mathutils import Vector
ROOT = r"D:\workspace\myrepo\my-pixijs-game\output\phantom-blade-zero-mod\character-v1"
SOURCE = os.path.join(ROOT, "character-reference-v1.blend")
OUT_BLEND = os.path.join(ROOT, "blockout-v1.blend")
OUT_GLB = os.path.join(ROOT, "blockout-v1.glb")
bpy.ops.wm.open_mainfile(filepath=SOURCE)
scene=bpy.context.scene
for c in list(bpy.data.collections):
    if c.name=="BLOCKOUT_CHARACTER__EDITABLE": bpy.data.collections.remove(c)
block=bpy.data.collections.new("BLOCKOUT_CHARACTER__EDITABLE"); scene.collection.children.link(block)
def material(name,color,metal=0,rough=.6):
    m=bpy.data.materials.get(name) or bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
    bs=m.node_tree.nodes.get("Principled BSDF"); bs.inputs["Base Color"].default_value=(*color,1); bs.inputs["Roughness"].default_value=rough; bs.inputs["Metallic"].default_value=metal; return m
skin=material("MAT_Skin",(.92,.67,.58),0,.55); hair=material("MAT_SilverLilacHair",(.64,.58,.78),0,.42); black=material("MAT_BlackVinyl",(.035,.025,.055),.15,.28); lav=material("MAT_LavenderJacket",(.47,.23,.82),0,.48); wingmat=material("MAT_WingMembrane",(.12,.07,.16),0,.62); gold=material("MAT_HaloGold",(.78,.42,.08),.65,.28); red=material("MAT_RedEyes",(.85,.05,.025),.05,.28); fish=material("MAT_FishnetBase",(.16,.10,.19),0,.7); stock=material("MAT_DarkStocking",(.22,.15,.20),0,.62)
def link(o,mat=None,name=None):
    if name:o.name=name
    for c in list(o.users_collection): c.objects.unlink(o)
    block.objects.link(o)
    if mat:o.data.materials.append(mat)
    return o
def finish(o):
    if hasattr(o.data,'polygons'):
        for p in o.data.polygons:p.use_smooth=True
    return o
def sphere(name,loc,scale,mat):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,location=loc); o=link(bpy.context.object,mat,name); o.scale=scale; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); return finish(o)
def cyl(name,loc,r,depth,mat,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=20,radius=r,depth=depth,location=loc,rotation=rot); o=link(bpy.context.object,mat,name); b=o.modifiers.new("Soft edges","BEVEL"); b.width=min(r*.22,.035); b.segments=2; return finish(o)
def cube(name,loc,scale,mat,rot=(0,0,0),bev=.03):
    bpy.ops.mesh.primitive_cube_add(location=loc,rotation=rot); o=link(bpy.context.object,mat,name); o.scale=scale; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); b=o.modifiers.new("Tailored bevel","BEVEL"); b.width=bev; b.segments=2; return o
def torus(name,loc,major,minor,mat,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=major,minor_radius=minor,major_segments=48,minor_segments=10,location=loc,rotation=rot); return link(bpy.context.object,mat,name)
# Body
sphere("Body_Torso",(0,0,1.18),(.205,.115,.34),skin); sphere("Body_Pelvis",(0,0,.86),(.19,.11,.17),skin); cyl("Body_Neck",(0,0,1.56),.055,.11,skin); sphere("Body_Head",(0,-.002,1.71),(.135,.12,.16),skin); sphere("Eye_L",(-.052,-.112,1.735),(.018,.012,.025),red); sphere("Eye_R",(.052,-.112,1.735),(.018,.012,.025),red)
# Legs: anatomical right viewer-left fishnet; anatomical left viewer-right stocking
for x,lmat,side in [(-.095,fish,"R"),(.095,stock,"L")]:
    cyl(f"Leg_{side}_upper",(x,0,.66),.07,.40,lmat); cyl(f"Leg_{side}_lower",(x,0,.32),.058,.30,lmat); cube(f"Boot_{side}",(x,-.01,.105),(.09,.16,.075),black,bev=.025); cube(f"Boot_{side}_shaft",(x,0,.30),(.073,.085,.19),black,bev=.02)
    for i in range(4): cube(f"Boot_{side}_strap_{i+1}",(x,-.09,.20+.07*i),(.082,.025,.015),black,bev=.008)
    cyl(f"Garter_{side}",(x,0,.82),.078,.022,black)
# Outfit
cube("Inner_Corset",(0,-.025,1.28),(.155,.065,.16),black,bev=.035); cube("Inner_Shorts",(0,-.015,.88),(.18,.095,.07),black,bev=.025); cube("Jacket_Back",(0,.045,1.08),(.24,.07,.27),lav,bev=.05)
for x in (-.185,.185): cube("Jacket_Lapel_"+('L' if x<0 else 'R'),(x,-.075,1.30),(.07,.035,.20),lav,rot=(0,0,(-.20 if x<0 else .20)),bev=.025)
for x,sgn in [(-.29,-1),(.29,1)]:
    rot=(0,sgn*math.radians(20),0); cyl("Jacket_Sleeve_"+('L' if x<0 else 'R'),(x,-.005,1.21),.095,.34,lav,rot); cyl("Jacket_Cuff_"+('L' if x<0 else 'R'),(x+sgn*.09,-.005,1.07),.075,.11,black,rot); cyl("Arm_"+('L' if x<0 else 'R'),(x+sgn*.12,-.01,.98),.045,.28,skin,rot); sphere("Hand_"+('L' if x<0 else 'R'),(x+sgn*.19,-.01,.84),(.055,.045,.07),skin)
# Hair / cap
cube("Cap",(0,-.05,1.88),(.15,.12,.06),black,bev=.025)
for x in (-.085,.085):
    bpy.ops.mesh.primitive_cone_add(vertices=4,radius1=.07,radius2=0,depth=.13,location=(x,-.04,1.98),rotation=(0,0,math.radians(45))); link(bpy.context.object,black,"Cap_Ear_"+('L' if x<0 else 'R'))
    for i in range(4): sphere("Ponytail_"+('L' if x<0 else 'R')+f"_{i+1}",(x+(x/abs(x))*.055*math.sin(i*.8),.015,1.72-i*.09),(.075-.008*i,.065,.095),hair)
sphere("Bangs",(0,-.11,1.81),(.13,.035,.10),hair)
# Wings
for side in (-1,1):
    s=side; verts=[(s*.18,.05,1.43),(s*.39,.055,1.46),(s*.60,.06,1.30),(s*.52,.06,1.12),(s*.40,.06,1.22),(s*.28,.06,1.08),(s*.20,.06,1.20)]; me=bpy.data.meshes.new("Wing"); me.from_pydata(verts,[],[tuple(range(7))]); me.update(); o=link(bpy.data.objects.new("Wing_"+('L' if s<0 else 'R'),me),wingmat); sol=o.modifiers.new("Wing thickness","SOLIDIFY"); sol.thickness=.025
torus("Halo",(0,0,2.08),.19,.012,gold,rot=(math.radians(90),0,0))
# Provisional skeleton
ad=bpy.data.armatures.new("PBZ_Soul_Provisional_Rig"); arm=bpy.data.objects.new("PBZ_Soul_Provisional_Rig",ad); block.objects.link(arm); bpy.context.view_layer.objects.active=arm; arm.select_set(True); bpy.ops.object.mode_set(mode='EDIT')
def bone(n,h,t,p=None):
    b=ad.edit_bones.new(n); b.head=h; b.tail=t; b.parent=ad.edit_bones.get(p) if p else None
bone('root',(0,0,.05),(0,0,.15)); bone('pelvis',(0,0,.75),(0,0,.95),'root'); bone('spine_01',(0,0,.95),(0,0,1.18),'pelvis'); bone('spine_02',(0,0,1.18),(0,0,1.45),'spine_01'); bone('neck',(0,0,1.45),(0,0,1.60),'spine_02'); bone('head',(0,0,1.60),(0,0,1.82),'neck')
for s,x in [('L',-1),('R',1)]:
    bone('upperarm_'+s,(x*.17,0,1.40),(x*.32,0,1.22),'spine_02'); bone('forearm_'+s,(x*.32,0,1.22),(x*.43,0,.98),'upperarm_'+s); bone('hand_'+s,(x*.43,0,.98),(x*.45,0,.84),'forearm_'+s); bone('thigh_'+s,(x*.09,0,.90),(x*.095,0,.58),'pelvis'); bone('calf_'+s,(x*.095,0,.58),(x*.095,0,.24),'thigh_'+s); bone('foot_'+s,(x*.095,0,.24),(x*.095,-.15,.08),'calf_'+s)
bpy.ops.object.mode_set(mode='OBJECT'); arm.hide_viewport=True; arm['skeleton_status']='PROVISIONAL; not game-compatible'; arm['weights_status']='NONE'
scene['character_blockout_stage']='editable low-poly blockout'; scene['character_blockout_height_m']=2.1; scene['game_compatibility']='unverified'; scene['next_step']='Replace coarse primitives with Meshy export, fit to PBZ skeleton and cook compatible resources'
doc=bpy.data.texts.get('BLOCKOUT_README') or bpy.data.texts.new('BLOCKOUT_README'); doc.clear(); doc.write('Procedural editable blockout v1.\nNot a PBZ-ready asset: no weights, cooked resources or game compatibility.\n')
bpy.ops.wm.save_as_mainfile(filepath=OUT_BLEND)
bpy.ops.object.select_all(action='DESELECT')
for o in block.objects:
    if o.type in {'MESH','ARMATURE'}: o.select_set(True)
try: bpy.ops.export_scene.gltf(filepath=OUT_GLB,export_format='GLB',use_selection=True,export_apply=True,export_yup=True,export_animations=False)
except Exception as exc: print('GLB_EXPORT_FAILED',repr(exc))
print(json.dumps({'blend':OUT_BLEND,'glb':OUT_GLB,'mesh_objects':sum(1 for o in block.objects if o.type=='MESH'),'armatures':sum(1 for o in block.objects if o.type=='ARMATURE'),'game_ready':False},ensure_ascii=False))
