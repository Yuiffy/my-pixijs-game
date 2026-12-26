// Generate small, self-contained GLBs from the same geometry as the game.
// No player rig, downloaded textures or game save data goes into this kit.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const build = require('../../tmp/oshi/node_modules/esbuild');

const dest = path.resolve('output/oshi/gear47');
build.buildSync({
  stdin: {
    contents: `
      export * as T from 'three';
      export { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
      export { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
      export { signatureModel, fold } from './signature-gear';
      export { attire } from './cosmetics';
      export { anchor, cutters, parasol } from './loadout';
    `,
    resolveDir: path.resolve('toy/oshi'),
  },
  bundle: true,
  platform: 'node',
  format: 'cjs',
  outfile: path.resolve('tmp/oshi/gear-export47-runtime.cjs'),
});
const {
  T, GLTFExporter, GLTFLoader, signatureModel, fold, attire, anchor, cutters, parasol,
} = require('../../tmp/oshi/gear-export47-runtime.cjs');

global.FileReader ??= class BinaryReader {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend();
  }
};

function pair() {
  const group = new T.Group();
  for (const side of [-1, 1]) {
    const handle = signatureModel(cutters);
    handle.name = side === 1 ? 'RightHand' : 'LeftHand';
    handle.position.y = 0.156 * side;
    handle.position.z = -0.077 * side;
    group.add(handle);
  }
  return group;
}
function parasolDemo(handle) {
  const times = [0, 0.28, 0.33, 0.4, 0.49, 0.54, 1.46, 1.52, 1.63, 1.69, 1.72, 2];
  const open = [0, 0, 0.09, 0.51, 0.92, 1, 1, 0.84, 0.29, 0.04, 0, 0];
  const track = new T.VectorKeyframeTrack(
    'canopy.scale',
    times,
    open.flatMap((amount) => {
      fold(handle, amount);
      return handle.getObjectByName('canopy').scale.toArray();
    }),
  );
  return [new T.AnimationClip('OpenClose', -1, [track])];
}
function accessories(id) {
  const group = new T.Group();
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.61, metalness: 0.034 });
  for (const [i, geo] of attire(id).entries()) {
    const mesh = new T.Mesh(geo, mat);
    mesh.name = ['Head', 'Pin', 'Pack'][i];
    if (i) mesh.position.set(i === 1 ? -0.09 : 0.09, -0.218, 0.01);
    group.add(mesh);
  }
  return group;
}
async function writeModel(name, root, clips = []) {
  root.name = 'OshiProps';
  root.updateMatrixWorld(true);
  const bytes = await new GLTFExporter().parseAsync(root, { binary: true, trs: true, animations: clips });
  const filename = path.join(dest, `${name}.glb`);
  fs.writeFileSync(filename, Buffer.from(bytes));
  const read = fs.readFileSync(filename);
  const copy = await new GLTFLoader().parseAsync(read.buffer.slice(read.byteOffset, read.byteOffset + read.length), '');
  assert.equal(copy.animations.length, clips.length);
  const before = new T.Box3().setFromObject(root);
  const after = new T.Box3().setFromObject(copy.scene);
  assert(before.min.distanceTo(after.min) < 1e-5 && before.max.distanceTo(after.max) < 1e-5);
  let triangles = 0;
  copy.scene.traverse((o) => {
    if (!o.isMesh) return;
    const geo = o.geometry;
    assert(geo.getAttribute('color') && !o.material.map);
    assert(geo.getAttribute('position').array.every(Number.isFinite));
    triangles += (geo.index || geo.getAttribute('position')).count / 3;
  });
  assert(triangles > 200);
  if (clips.length) {
    const mixer = new T.AnimationMixer(copy.scene);
    mixer.clipAction(copy.animations[0]).play();
    const width = () => new T.Box3().setFromObject(copy.scene).getSize(new T.Vector3()).x;
    const original = width();
    mixer.setTime(1);
    assert(width() > original * 4);
    mixer.setTime(1.99);
    assert(Math.abs(width() - original) < 0.0001);
  }
  console.log(name, triangles, 'triangles', read.length, 'bytes', copy.animations.map((a) => a.name));
}
async function run() {
  fs.mkdirSync(dest, { recursive: true });
  const rain = signatureModel(parasol);
  await writeModel('01-岁己-双美工刀', pair());
  await writeModel('02-栞栞-贝壳伞', rain, parasolDemo(rain));
  await writeModel('03-海子姐-脆鲨锚', signatureModel(anchor));
  await writeModel('04-獭獭栞人-头套与配饰', accessories(1));
  await writeModel('05-脆鲨人-头套与配饰', accessories(2));
  const guide = [
    '猛攻我推　／　五星街　第 47 版　　角色武器和主角配饰',
    '',
    '五个独立的 GLB，使用游戏中相同的三维几何和顶点颜色。可直接导入 Blender 或 glTF 查看器。',
    '坐标使用 glTF 右手系，单位为米。武器的握点在各自局部原点，+Z 指向前端，+Y 朝上。',
    '',
    '01　双美工刀。两个握点分别为 RightHand 与 LeftHand，取单把使用时可直接取对应节点。',
    '02　贝壳伞。播放 OpenClose 即可开伞和收伞，全长 2 秒。取第 1 秒为撑开的姿态。',
    '03　脆鲨锚。以主手为原点，转动模型即可查看救生圈和立体小鲨鱼。',
    '04、05　头套与配饰。Head、Pin、Pack 分别为头套、胸针和背包挂饰，面向 +Z。附带展示位置，使用时按角色骨骼单独绑定。',
    '',
    '这些文件仅含道具，不含角色身体和动作。游戏内置模型，无需另行安装。',
  ];
  fs.writeFileSync(path.join(dest, '模型说明.txt'), `\uFEFF${guide.join('\r\n')}`);
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
