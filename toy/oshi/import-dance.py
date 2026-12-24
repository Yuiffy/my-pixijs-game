"""Bake our local Sui MMD FK exports to compact joint tracks. No audio or camera data."""
from pathlib import Path
from struct import unpack
import numpy as np
from scipy.spatial.transform import Rotation as R
import json, base64

source = Path('output/sui-mmd')
clips = [
    ('Milk Tea Twist','pmx/release','Sui'),
    ('Rise','r2/pmx/check12','Rise'),
    ('Celeste','r2/pmx/check12','Celeste'),
    ('Little Comet','r2/face/Comet09/mmd','Little_Comet'),
]

def skeleton(path):
    f=path.open('rb')
    def num(n=4): return int.from_bytes(f.read(n),'little',signed=True)
    def skip(n): f.seek(n,1)
    def name(): return f.read(num()).decode('utf-16-le' if enc==0 else 'utf-8')
    skip(9)
    enc,uv,vi,ti,mi,bi,mo,ri=f.read(8)
    for _ in range(4): name()
    for _ in range(num()):
        skip(32+uv*16)
        skip([bi,2*bi+4,4*bi+16,2*bi+40,4*bi+16][num(1)]+4)
    skip(vi*num())
    for _ in range(num()): name()
    for _ in range(num()):
        name();name();skip(65+2*ti+1)
        skip(1 if num(1) else ti)
        name();skip(4)
    names=[];bones=[]
    for _ in range(num()):
        key=name();name()
        pos=np.array(unpack('<3f',f.read(12)))
        parent=num(bi);skip(4);flags=num(2)
        skip(bi if flags&1 else 12)
        if flags&768: skip(bi+4)
        if flags&1024: skip(12)
        if flags&2048: skip(24)
        if flags&8192: skip(4)
        if flags&32:
            skip(bi+8)
            for _ in range(num()):
                skip(bi)
                if num(1):skip(24)
        names.append(key); bones.append((pos,parent))
    return dict(zip(names,[(p,names[i] if i>=0 else '') for p,i in bones]))

def bake(title, folder, stem):
    p=source/folder
    bones=skeleton(p/'Sui.pmx' if (p/'Sui.pmx').exists() else source/'r2/pmx/check12/Sui.pmx')
    frames={}
    with (p/(stem+'.vmd')).open('rb') as f:
        f.seek(50)
        for i in range(unpack('<I',f.read(4))[0]):
            key,t,*a=unpack('<15sI7f64x',f.read(111))
            frames.setdefault(key.split(b'\0')[0].decode('cp932'),{})[t]=a
    n=len(frames['センター'])
    world={}
    def solve(k):
        if k in world:return world[k]
        pos,parent=bones[k]
        q=frames.get(k,{})
        samples=np.array([q.get(i,[0,0,0,0,0,0,1]) for i in range(n)])
        rot=R.from_quat(samples[:,3:])
        move=samples[:,:3]+pos
        if parent:
            up,pr=solve(parent)
            move=up+pr.apply(move-bones[parent][0])
            rot=pr*rot
        world[k]=(move,rot)
        return move,rot
    tracks=[]
    for k in ['下半身','上半身2','頭']:
        q=solve(k)[1].as_quat()
        tracks.append(q*[-1,-1,1,1])
    for side in '左右':
        for a,b in [('腕','ひじ'),('ひじ','手首'),('足','ひざ'),('ひざ','足首'),('足首','つま先')]:
            d=(solve(side+b)[0]-solve(side+a)[0])*[1,1,-1]
            tracks.append(d/np.linalg.norm(d,axis=1)[:,None])
    p=solve('下半身')[0]
    p=(p-np.mean(p,axis=0))*[0.12,0.1,-0.1]
    tracks.append(p)
    out=np.concatenate(tracks,axis=1)
    print(title,n,out.shape,np.round(np.ptp(p,axis=0),2))
    raw=np.rint(out.clip(-1,1)*32767).astype('<i2').tobytes()
    return dict(title=title,data=base64.b64encode(raw).decode())

if __name__=='__main__':
    baked=[bake(*clip) for clip in clips]
    Path(__file__).with_name('dances.json').write_text(json.dumps(baked,indent=1))
