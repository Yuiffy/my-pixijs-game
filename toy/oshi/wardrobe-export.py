"""Export the three PBZ costumes into the game's +X-facing Mixamo convention.
Run Blender in background from repository root with --python this_file -- PBZ_REPO.
"""
import bpy, json, sys, struct
import numpy as np
from mathutils import Vector, Matrix
from pathlib import Path

repo = Path(sys.argv[sys.argv.index('--')+1]).resolve()
out = Path('tmp/oshi/wardrobe')
out.mkdir(exist_ok=True,parents=True)
sources = {
    'rose':repo/'models/jk-pink-beret-r13/Sui_PBZ_R13.blend',
    'pony':repo/'models/jk-motion-v4-candidate/sui-jk-motion-source.blend',
    'jirai':repo/'models/jirai-skirt-shape-v1/Sui_Jirai_R8_Shape_Editable.blend',
}
names={'pelvis':'Hips','spine_01':'Spine','spine_03':'Spine1','spine_05':'Spine2','neck_01':'Neck','head':'Head'}
for suffix,side in [('_l','Left'),('_r','Right')]:
    for b,k in zip('clavicle upperarm lowerarm hand thigh calf foot ball'.split(),'Shoulder Arm ForeArm Hand UpLeg Leg Foot ToeBase'.split()):
        names[b+suffix]=side+k
    for f in ['index','middle','ring','pinky','thumb']:
        for n in range(1,4):names[f+'_0'+str(n)+suffix]=side+'Hand'+f.title()+str(n)

def build(key,path):
    bpy.ops.wm.open_mainfile(filepath=str(path),load_ui=False,use_scripts=False)
    objs=bpy.context.scene.objects
    rig=next(o for o in objs if o.type=='ARMATURE')
    mesh=[o for o in objs if o.type=='MESH' and not o.hide_render]
    rig.data.pose_position='POSE'
    rig.animation_data_clear()
    for b in rig.pose.bones:b.matrix_basis.identity()
    bpy.context.view_layer.update()
    # Relax the A pose before sampling the new bind matrices.
    for s,sign in [('_l',1),('_r',-1)]:
        for a,b,vec in [('upperarm','lowerarm',(.53*sign,-.05,-1)),('lowerarm','hand',(.31*sign,-.19,-1))]:
            j=rig.pose.bones[a+s]
            v=rig.pose.bones[b+s].head-j.head
            rot=v.rotation_difference(Vector(vec).normalized()).to_matrix().to_4x4()
            j.matrix=Matrix.Translation(j.head)@rot@Matrix.Translation(-j.head)@j.matrix
            bpy.context.view_layer.update()
    scale=1.0/(rig.matrix_world@rig.pose.bones['pelvis'].head).z*.501
    def coords(v):
        x,y,z=v
        return np.array([-y*scale+.024,z*scale+(-.0027 if key=="jirai" else .029),-x*scale])
    joints=list(names)
    def joint(b):
        while b and b.name not in names:b=b.parent
        return joints.index(b.name) if b else 0
    xyz=[coords(rig.matrix_world@rig.pose.bones[k].head) for k in joints]
    parents=[joint(rig.data.bones[k].parent) for k in joints]
    if key=='rose':
        for sign,side in [(1,'Left'),(-1,'Right')]:
            parents.append(joints.index('head'))
            joints.append(side+'Ear')
            xyz.append(coords(Vector((sign*.092,-.032,1.98))))
    doc=dict(asset={'version':'2.0'},nodes=[],meshes=[],scenes=[{'nodes':[0,len(joints)]}],scene=0,
             accessors=[],bufferViews=[],images=[],textures=[],materials=[])
    data=bytearray()
    def view(buf):
        i=len(doc['bufferViews'])
        doc['bufferViews'].append(dict(buffer=0,byteOffset=len(data),byteLength=len(buf)))
        data.extend(buf);data.extend(bytes(-len(data)%4))
        return i
    def acc(v,fmt,kind,limits=False):
        a=np.asarray(v,dtype=fmt)
        obj=dict(bufferView=view(a.tobytes()),componentType={'f':5126,'H':5123,'I':5125}[fmt],count=len(a),type=kind)
        if limits:obj.update(min=a.min(0).tolist(),max=a.max(0).tolist())
        doc['accessors'].append(obj)
        return len(doc['accessors'])-1
    inv=[]
    for i,k in enumerate(joints):
        node=dict(name='mixamorig'+names.get(k,k),translation=(xyz[i]-xyz[parents[i]] if i else xyz[i]).tolist())
        kids=[j for j,p in enumerate(parents) if j and p==i]
        if kids:node['children']=kids
        doc['nodes'].append(node)
        m=np.eye(4);m[:3,3]=-xyz[i];inv.append(m.T.flatten())
    doc['skins']=[dict(inverseBindMatrices=acc(inv,'f','MAT4'),joints=list(range(len(inv))),skeleton=0)]
    doc['nodes'].append(dict(name='Sui_'+key,mesh=0,skin=0))
    groups={}
    for o in mesh:
        ev=o.evaluated_get(bpy.context.evaluated_depsgraph_get())
        m=ev.data;m.calc_loop_triangles()
        pos=[coords(ev.matrix_world@v.co)for v in m.vertices]
        groups_map=[joint(rig.data.bones.get(g.name))for g in o.vertex_groups]
        skin=[]
        for i,v in enumerate(m.vertices):
            w={}
            for g in v.groups:
                b=groups_map[g.group];w[b]=w.get(b,0)+g.weight
            if o.name.startswith('Outfit_Ears'):
                amount=float(np.clip((pos[i][1]-xyz[-1][1])/.042,0,1))
                w={5:1-amount,len(joints)-(2 if pos[i][2]<0 else 1):amount}
            pairs=sorted(w.items(),key=lambda x:-x[1])[:4]
            total=sum(t for _,t in pairs)
            if not total:pairs=[(0,1.)];total=1.
            skin.append([(k,t/total)for k,t in pairs]+[(0,0)]*(4-len(pairs)))
        uv=m.uv_layers.active.data
        for slot,mat in enumerate(m.materials):
            if mat.name.endswith('Sim'):continue
            im=next((n.image for n in mat.node_tree.nodes if n.type=='TEX_IMAGE' and n.image),None)
            color=(1.,1.,1.) if im else tuple(next(n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs[0].default_value[:3])
            g=groups.setdefault(im,([],[],[],[],[],[],{}))
            P,N,U,C,S,I,index=g
            for tri in m.loop_triangles:
                if tri.material_index!=slot:continue
                for loop in tri.loops:
                    i=m.loops[loop].vertex_index
                    u,v=uv[loop].uv
                    nx,ny,nz=m.corner_normals[loop].vector
                    h=(o.name,i,u,v,color,round(nx,4),round(ny,4),round(nz,4))
                    if h not in index:
                        index[h]=len(P)
                        P.append(pos[i]);N.append((-ny,nz,-nx));U.append([u,1-v]);C.append(color);S.append(skin[i])
                    I.append(index[h])
    prim=[]
    for im,(P,N,U,C,S,I,_) in groups.items():
        if not I:continue
        attrs=dict(POSITION=acc(P,'f','VEC3',True),NORMAL=acc(N,'f','VEC3'),JOINTS_0=acc(np.array(S)[:,:,0],'H','VEC4'),WEIGHTS_0=acc(np.array(S)[:,:,1],'f','VEC4'))
        pbr=dict(metallicFactor=0,roughnessFactor=.85)
        if im:
            buf=im.packed_file.data
            assert buf.startswith(b'\x89PNG')
            pbr['baseColorTexture']=dict(index=len(doc['textures']))
            doc['textures'].append(dict(source=len(doc['images'])))
            doc['images'].append(dict(bufferView=view(buf),mimeType='image/png'))
            attrs['TEXCOORD_0']=acc(U,'f','VEC2')
        else:attrs['COLOR_0']=acc(C,'f','VEC3')
        prim.append(dict(material=len(prim),attributes=attrs,indices=acc(I,'I','SCALAR')))
        doc['materials'].append(dict(doubleSided=True,pbrMetallicRoughness=pbr))
        print(key,im.name if im else 'flat',len(P),len(I)//3,np.min(P,0),np.max(P,0))
    doc['meshes'].append(dict(primitives=prim))
    doc['buffers']=[dict(byteLength=len(data))]
    j=json.dumps(doc).encode();j+=b' '*(-len(j)%4)
    (out/(key+'.glb')).write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(j)+len(data),len(j),b'JSON')+j+struct.pack('<I4s',len(data),b'BIN\0')+data)

for key,path in sources.items():build(key,path)
