import bpy, math, os, json
from mathutils import Vector

ROOT = r"D:\workspace\myrepo\my-pixijs-game\output\phantom-blade-zero-mod\character-v1"
SRC = os.path.join(ROOT, "blockout-v1.blend")
OUT_BLEND = os.path.join(ROOT, "refined-v2.blend")
OUT_GLB = os.path.join(ROOT, "refined-v2.glb")
OUT_FRONT = os.path.join(ROOT, "refined-v2-front.png")
OUT_LEFT = os.path.join(ROOT, "refined-v2-left.png")
OUT_BACK = os.path.join(ROOT, "refined-v2-back.png")

bpy.ops.wm.open_mainfile(filepath=SRC)
scene = bpy.context.scene
block = bpy.data.collections.get("BLOCKOUT_CHARACTER__EDITABLE")
if not block:
    block = bpy.data.collections.new("BLOCKOUT_CHARACTER__EDITABLE")
    scene.collection.children.link(block)

DETAIL_NAME = "REFINED_V2_DETAILS"
old = bpy.data.collections.get(DETAIL_NAME)
if old:
    bpy.data.collections.remove(old)
details = bpy.data.collections.new(DETAIL_NAME)
scene.collection.children.link(details)

def mat(name, color, rough=.5, metallic=0.0, emission=None):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.diffuse_color = (*color, 1)
    m.use_nodes = True
    bs = m.node_tree.nodes.get("Principled BSDF")
    if bs:
        if bs.inputs.get("Base Color"): bs.inputs["Base Color"].default_value = (*color, 1)
        if bs.inputs.get("Roughness"): bs.inputs["Roughness"].default_value = rough
        if bs.inputs.get("Metallic"): bs.inputs["Metallic"].default_value = metallic
        if emission and bs.inputs.get("Emission Color"):
            bs.inputs["Emission Color"].default_value = (*emission, 1)
            bs.inputs["Emission Strength"].default_value = 0.7
    return m

lav = mat("MAT_LavenderJacket", (.40, .16, .72), .42)
lav_hi = mat("MAT_JacketTrim", (.68, .38, .95), .36)
black = mat("MAT_BlackVinyl", (.018, .012, .028), .24, .12)
metal = mat("MAT_BuckleMetal", (.42, .46, .55), .25, .8)
hair = mat("MAT_SilverLilacHair", (.54, .46, .72), .34)
hair_hi = mat("MAT_HairHighlight", (.78, .70, .92), .28)
wing = mat("MAT_WingRibs", (.10, .045, .14), .38)
gold = mat("MAT_HaloGold", (.78, .36, .045), .24, .65, (.95, .38, .06))
white = mat("MAT_EyeHighlight", (1.0, .78, .62), .20, 0.0, (.9, .5, .25))

def move_to_collection(o, collection=details):
    for c in list(o.users_collection): c.objects.unlink(o)
    collection.objects.link(o)
    return o

def apply_mat(o, material):
    if hasattr(o.data, "materials"):
        o.data.materials.clear()
        o.data.materials.append(material)
    return o

def cube(name, loc, scale, material, rot=(0,0,0), bevel=.01, parent_bone=None):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot)
    o = move_to_collection(bpy.context.object)
    o.name = name
    o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        b = o.modifiers.new("Tailored edge bevel", "BEVEL")
        b.width = bevel; b.segments = 3
    apply_mat(o, material)
    if parent_bone: rigid_parent(o, parent_bone)
    return o

def sphere(name, loc, scale, material, parent_bone=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, location=loc)
    o = move_to_collection(bpy.context.object)
    o.name = name; o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    apply_mat(o, material)
    for p in o.data.polygons: p.use_smooth = True
    if parent_bone: rigid_parent(o, parent_bone)
    return o

def torus(name, loc, major, minor, material, rot=(0,0,0), parent_bone=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=major, minor_radius=minor, major_segments=48, minor_segments=12, location=loc, rotation=rot)
    o = move_to_collection(bpy.context.object); o.name = name; apply_mat(o, material)
    for p in o.data.polygons: p.use_smooth = True
    if parent_bone: rigid_parent(o, parent_bone)
    return o

def curve(name, points, bevel, material, parent_bone=None):
    data = bpy.data.curves.new(name, "CURVE")
    data.dimensions = "3D"; data.resolution_u = 2; data.bevel_depth = bevel; data.bevel_resolution = 3
    sp = data.splines.new("BEZIER"); sp.bezier_points.add(len(points)-1)
    for bp, co in zip(sp.bezier_points, points):
        bp.co = co; bp.handle_left_type = "AUTO"; bp.handle_right_type = "AUTO"
    o = move_to_collection(bpy.data.objects.new(name, data)); apply_mat(o, material)
    if parent_bone: rigid_parent(o, parent_bone)
    return o

arm = bpy.data.objects.get("PBZ_Soul_Provisional_Rig")
def rigid_parent(o, bone_name):
    if not arm or bone_name not in arm.data.bones: return
    o.parent = arm; o.parent_type = "BONE"; o.parent_bone = bone_name

# Add a preview armature modifier with all existing geometry in the root group.
if arm:
    for o in [x for x in block.objects if x.type == "MESH"]:
        if "root" not in o.vertex_groups: o.vertex_groups.new(name="root")
        vg = o.vertex_groups["root"]
        if len(o.data.vertices): vg.add([v.index for v in o.data.vertices], 1.0, "REPLACE")
        if not any(m.type == "ARMATURE" for m in o.modifiers):
            mod = o.modifiers.new("PBZ preview armature", "ARMATURE"); mod.object = arm

# Jacket collar, shoulder piping, cuffs and back lacing.
cube("Jacket_Collar_L", (-.115,-.095,1.49), (.075,.035,.035), lav_hi, rot=(0,.15,-.25), bevel=.012, parent_bone="spine_02")
cube("Jacket_Collar_R", (.115,-.095,1.49), (.075,.035,.035), lav_hi, rot=(0,-.15,.25), bevel=.012, parent_bone="spine_02")
for x in (-.275, .275):
    curve("Shoulder_Piping", [(x,-.11,1.39),(x*1.08,-.12,1.27),(x*1.02,-.10,1.12)], .012, lav_hi, "spine_02")
    cube("Cuff_Accent", (x + (0.08 if x>0 else -0.08), -.095, 1.08), (.035,.018,.055), lav_hi, bevel=.01, parent_bone="forearm_R" if x>0 else "forearm_L")
for z in (1.10, 1.18, 1.26):
    cube("Back_Lace", (0,.119,z), (.095,.012,.012), lav_hi, bevel=.008, parent_bone="spine_01")
    cube("Back_Lace_Center", (0,.105,z), (.012,.018,.018), metal, bevel=.006, parent_bone="spine_01")

# Corset eyelets and front lacing.
for z in (1.19,1.25,1.31,1.37):
    for x in (-.072,.072):
        sphere("Corset_Eyelet", (x,-.101,z), (.009,.006,.009), metal, "spine_02")
    curve("Corset_Lace", [(-.06,-.112,z),(.06,-.112,z-.035)], .006, lav_hi, "spine_02")

# Hat brim, ear insets and tiny front mark.
cube("Cap_Brim", (0,-.14,1.865), (.19,.08,.018), black, rot=(.08,0,0), bevel=.014, parent_bone="head")
for x in (-.085,.085):
    cube("Cap_Ear_Inner", (x,-.055,1.98), (.035,.012,.05), lav_hi, rot=(0,0,math.radians(45)), bevel=.008, parent_bone="head")
torus("Cap_Logo", (0,-.221,1.895), .035, .006, lav_hi, rot=(math.radians(90),0,0), parent_bone="head")

# Curled twin-tail strands and hair ties.
for side, x in (("L",-.11),("R",.11)):
    for j in range(3):
        s = 1 if x > 0 else -1
        pts=[]
        for i in range(5):
            t=i/4; pts.append((x+s*(.03+.025*math.sin(t*math.pi+j)), .02-.02*t, 1.73-.16*t-.03*math.sin(t*math.pi)))
        curve("Ponytail_{}_Strand_{}".format(side,j+1), pts, .015, hair_hi if j==1 else hair, "head")
    torus("HairTie_"+side, (x,.01,1.73), .034, .009, lav_hi, rot=(math.radians(90),0,0), parent_bone="head")

# Eye highlights and small mouth mark. Add an explicit outer eye shell for the
# blockout face; this stays visible even while the provisional rig is replaced.
eye_red = mat("MAT_EyeRed_Accent", (.95, .025, .015), .18, .05, (.9, .015, .005))
# A thin front face shell keeps the preview readable while the final Meshy/PBZ
# head is still pending. It is intentionally separate from the base head.
sphere("Face_Shell_Preview", (0,-.13,1.72), (.132,.014,.148), bpy.data.materials.get("MAT_Skin"))
for x in (-.052,.052):
    sphere("Eye_Outer_Accent", (x,-.165,1.748), (.034,.008,.042), eye_red)
    curve("Eyelash", [(x-.028,-.173,1.78),(x,-.176,1.792),(x+.028,-.173,1.78)], .004, black)
for x in (-.052,.052): sphere("Eye_Highlight", (x,-.126,1.744), (.006,.004,.009), white, "head")
curve("Mouth", [(-.018,-.124,1.665),(0,-.128,1.66),(.018,-.124,1.665)], .004, black, "head")

# Wing edge ribs and membranes: keep existing silhouette, add readable construction.
for s, side in ((-1,"L"),(1,"R")):
    anchor=(s*.20,.07,1.40)
    for j, end in enumerate([(s*.40,.065,1.43),(s*.55,.065,1.30),(s*.47,.065,1.15)]):
        curve("Wing_{}_Rib_{}".format(side,j+1), [anchor,((anchor[0]+end[0])/2,.055,(anchor[2]+end[2])/2+.03),end], .009, wing, "spine_02")
    curve("Wing_{}_Edge".format(side), [(s*.20,.06,1.41),(s*.38,.06,1.16),(s*.52,.06,1.12)], .012, lav_hi, "spine_02")

# Boot buckles and toe caps.
for side,x in (("R",-.095),("L",.095)):
    for i in range(4):
        z=.20+.07*i
        cube("Boot_{}_Buckle_{}".format(side,i+1), (x + (-.0), -.119, z), (.025,.012,.018), metal, bevel=.006, parent_bone="calf_"+side)
        cube("Boot_{}_Buckle_Pin_{}".format(side,i+1), (x, -.134, z), (.004,.006,.004), metal, bevel=.002, parent_bone="calf_"+side)
    cube("Boot_{}_ToeCap".format(side), (x,-.17,.10), (.075,.018,.035), black, bevel=.012, parent_bone="foot_"+side)

# Halo ornaments.
for a in (0, math.pi/2, math.pi, 3*math.pi/2):
    x=.19*math.cos(a); y=.19*math.sin(a)
    sphere("Halo_Star", (x,y,2.08), (.014,.014,.014), gold, "head")

# Improve visible materials on original blockout parts.
for name in ("Jacket_Back","Jacket_Lapel_L","Jacket_Lapel_R","Jacket_Sleeve_L","Jacket_Sleeve_R"):
    o=bpy.data.objects.get(name)
    if o: apply_mat(o,lav)
for name in ("Cap","Cap_Ear_L","Cap_Ear_R","Boot_R","Boot_L","Boot_R_shaft","Boot_L_shaft"):
    o=bpy.data.objects.get(name)
    if o: apply_mat(o,black)

# The original blockout's bangs were a temporary volume that covered the entire
# face. Compress it into a forehead fringe so the eyes and mouth remain visible
# in the modeling reference renders.
bangs = bpy.data.objects.get("Bangs")
if bangs:
    bangs.scale = (1.0, .72, .42)
    bangs.location.z = 1.825

# Pull the eye spheres slightly beyond the head surface; the blockout placed
# them a fraction inside the skin volume, which made them disappear in renders.
for eye_name in ("Eye_L", "Eye_R"):
    eye = bpy.data.objects.get(eye_name)
    if eye: eye.location.y = -0.17

# Cameras and neutral studio lighting for evidence renders.
def look_at(obj, target):
    obj.rotation_euler = (Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()
def camera(name, loc, target):
    c=bpy.data.objects.get(name)
    if not c:
        data=bpy.data.cameras.new(name); c=bpy.data.objects.new(name,data); scene.collection.objects.link(c)
    c.location=loc; c.data.type='ORTHO'; c.data.ortho_scale=2.35; look_at(c,target); return c
cam_front=camera("RENDER_FRONT",(0,-5,1.08),(0,0,1.08))
cam_left=camera("RENDER_LEFT",(-5,0,1.08),(0,0,1.08))
cam_back=camera("RENDER_BACK",(0,5,1.08),(0,0,1.08))
scene.camera=cam_front
scene.render.engine='BLENDER_EEVEE_NEXT'
scene.render.resolution_x=700; scene.render.resolution_y=900; scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'; scene.render.film_transparent=False
if scene.world is None:
    scene.world = bpy.data.worlds.new("REFINED_V2_WORLD")
scene.world.color=(.025,.025,.035)
for old_name in [n for n in list(bpy.data.objects.keys()) if n.startswith('REFINE_LIGHT_')]: bpy.data.objects.remove(bpy.data.objects[old_name],do_unlink=True)
def light(name, loc, energy, size, color):
    d=bpy.data.lights.new(name,'AREA'); d.energy=energy; d.shape='DISK'; d.size=size; d.color=color
    o=bpy.data.objects.new(name,d); scene.collection.objects.link(o); o.location=loc; look_at(o,(0,0,1.05)); return o
light('REFINE_LIGHT_KEY',(-3,-4,3),800,3.0,(.80,.72,1.0))
light('REFINE_LIGHT_FILL',(3,-2,2),500,2.5,(1.0,.45,.32))
light('REFINE_LIGHT_RIM',(0,3,2.8),900,2.0,(.45,.40,1.0))

scene['character_blockout_stage']='refined stylized preview v2'
scene['mesh_source']='procedural blockout v1; Meshy input not yet available'
scene['game_compatibility']='unverified; preview rig only'
scene['refinement_notes']='Added jacket construction, hair strands, wing ribs, buckles, facial marks, studio cameras and armature preview modifier.'

def render(path, cam):
    scene.camera=cam; scene.render.filepath=path; bpy.ops.render.render(write_still=True)
render(OUT_FRONT,cam_front); render(OUT_LEFT,cam_left); render(OUT_BACK,cam_back)
bpy.ops.wm.save_as_mainfile(filepath=OUT_BLEND)

bpy.ops.object.select_all(action='DESELECT')
for o in list(block.objects)+list(details.objects):
    if o.type in {'MESH','CURVE','ARMATURE'}: o.select_set(True)
try:
    bpy.ops.export_scene.gltf(filepath=OUT_GLB, export_format='GLB', use_selection=True, export_apply=True, export_yup=True, export_animations=False)
except Exception as exc:
    print('GLB_EXPORT_FAILED', repr(exc))

print(json.dumps({'blend':OUT_BLEND,'glb':OUT_GLB,'front':OUT_FRONT,'left':OUT_LEFT,'back':OUT_BACK,'details':len(details.objects),'preview_rig':bool(arm),'game_ready':False}, ensure_ascii=False))
