import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import fs from 'node:fs'
import {Vector3} from 'three'
globalThis.self=globalThis
for(let model of ['cookie','shiori','nana','sui','mofu','nagisa','mizuki']){
const b=fs.readFileSync(model==='sui'?'public/games/echo-zero/sui.glb':'tmp/oshi/'+model+'.glb')
const end=20+b.readUInt32LE(12),g=JSON.parse(b.subarray(20,end))
g.materials=g.materials.map(()=>({}))
b.fill(32,20,end);Buffer.from(JSON.stringify(g)).copy(b,20)
const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')
scene.updateMatrixWorld(true)
console.log(model);scene.traverse(n=>{if(/(LeftArm|LeftHand|LeftFoot|LeftToeBase|RightHand|RightArm|RightForeArm|LeftUpLeg|LeftLeg|LeftEye|Head)$/.test(n.name)&&(model==='cookie'||/LeftHand|LeftToeBase|LeftEye/.test(n.name)))console.log(n.name,n.getWorldPosition(new Vector3()).toArray().map(x=>x.toFixed(3)).join(' '))})
}
