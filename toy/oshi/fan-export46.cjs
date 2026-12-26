// Optional, standalone GLBs for inspecting the models in Blender or a glTF
// viewer. The game builds the same rig once per species; it never loads these.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const build = require('../../tmp/oshi/node_modules/esbuild');

const dest = path.resolve('output/oshi/fans46');
const file = path.resolve('tmp/oshi/fan-export46-runtime.cjs');
build.buildSync({
  stdin: {
    contents: `
      export * as T from 'three';
      export { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
      export { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
      export { actor, names } from './entity';
      export { point } from './world';
      export { fans, species, asFan, supporters } from './fans';
      export { moves, initiate } from './combat';
      export { fanModel } from './fan-pose';
    `,
    resolveDir: path.resolve('toy/oshi'),
  },
  bundle: true,
  platform: 'node',
  format: 'cjs',
  outfile: file,
});
const {
  T,
  GLTFExporter,
  GLTFLoader,
  names,
  supporters,
  actor,
  point,
  fans,
  species,
  asFan,
  initiate,
  moves,
  fanModel,
} = require('../../tmp/oshi/fan-export46-runtime.cjs');
// GLTFExporter only needs asynchronous Blob → ArrayBuffer here. No textures,
// HTML canvas, external sources or network access in this export path.
global.FileReader ??= class BinaryReader {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend();
  }
};

const actions = ['Idle', 'Walk', 'Special', 'Close'];
function bake(figure, kind, action) {
  const a = asFan(actor('imp', point(0, 0), 2), kind);
  if (action === 'Walk') {
    a.pace = fans[kind].speed;
    if (kind === 'pup') a.escaping = 1;
  }
  const attack = action === 'Special' || action === 'Close';
  if (attack) {
    a.sequence = action === 'Special' ? 0 : 1;
    initiate(a, action === 'Special' ? 7 : 1);
  }
  const frames = attack ? Math.ceil((a.duration + 0.26) * 30) : action === 'Walk' ? 60 : 102;
  const times = Array.from({ length: frames + 1 }, (_, i) => i / 30);
  const { bones } = figure.mesh.skeleton;
  const tracks = bones.flatMap((bone) => ['position', 'quaternion', 'scale'].map((prop) => ({ bone, prop, keys: [] })));
  figure.pulse(a, 1.12);
  const pose = tracks.map(({ bone, prop }) => bone[prop].clone());
  for (const t of times) {
    if (attack) {
      a.elapsed = t;
      a.landed = t >= moves[a.tech].wind;
      if (t >= a.duration) a.act = 'idle';
    } else if (action === 'Walk') {
      a.walk = (t * 2 * Math.PI) / 0.88;
    }
    figure.pulse(a, 1.12 + t);
    // Make exported loops seamless. Only blend the last few samples of
    // the secondary movement; preserve the entire windup and strike.
    const left = frames / 30 - t;
    tracks.forEach(({ bone, prop, keys }, index) => {
      const current = bone[prop].clone();
      const blend = 1 - T.MathUtils.smoothstep(left, 0, attack ? 0.24 : 0.2);
      if (prop === 'quaternion') {
        current.slerp(pose[index], blend).normalize();
        // Ensure sign continuity even for the double turn of the candy.
        const prev = keys.at(-1);
        if (prev && current.dot(prev) < 0) current.set(-current.x, -current.y, -current.z, -current.w);
      } else current.lerp(pose[index], blend);
      keys.push(current);
    });
  }
  const data = [];
  for (const { bone, prop, keys } of tracks) {
    if (keys.every((key) => key.equals(keys[0]))) continue;
    const Track = prop === 'quaternion' ? T.QuaternionKeyframeTrack : T.VectorKeyframeTrack;
    const values = keys.flatMap((key) => key.toArray());
    assert(values.every(Number.isFinite));
    data.push(new Track(`${bone.name}.${prop}`, times, values));
  }
  const name = attack ? moves[a.tech].label : action === 'Walk' ? '移动' : '待机';
  const clip = new T.AnimationClip(action, -1, data).optimize();
  assert(clip.validate());
  return { clip, name };
}
async function inspect(target, entries, count, triangles, kind) {
  const src = fs.readFileSync(target);
  const copy = await new GLTFLoader().parseAsync(src.buffer.slice(src.byteOffset, src.byteOffset + src.length), '');
  assert.deepEqual(
    copy.animations.map((c) => c.name),
    entries.map(({ clip }) => clip.name),
  );
  let mesh;
  copy.scene.traverse((node) => {
    if (node.isSkinnedMesh) {
      assert(!mesh);
      mesh = node;
    }
  });
  assert.equal(mesh.skeleton.bones.length, count);
  assert.equal(mesh.userData.supporter, supporters[kind]);
  assert.equal(mesh.userData.resident, names[supporters[kind]]);
  assert.equal(mesh.geometry.index.count, triangles * 3);
  assert(mesh.geometry.attributes.color);
  const mixer = new T.AnimationMixer(copy.scene);
  const bounds = new T.Box3();
  for (const clip of copy.animations) {
    assert(clip.validate());
    const action = mixer.clipAction(clip);
    action.play();
    const first = new T.Box3();
    let moved = 0;
    for (let f = 0; f <= 20; f++) {
      mixer.setTime((f * clip.duration) / 21);
      copy.scene.updateMatrixWorld(true);
      mesh.skeleton.update();
      mesh.computeBoundingBox();
      const box = mesh.boundingBox;
      assert(!box.isEmpty() && [...box.min, ...box.max].every(Number.isFinite));
      if (f === 0) first.copy(box);
      moved = Math.max(moved, box.min.distanceTo(first.min), box.max.distanceTo(first.max));
      bounds.union(box);
    }
    assert(moved > 0.001, `${kind} ${clip.name} is static`);
    mixer.stopAllAction();
  }
  assert(bounds.min.y > -0.02, `${kind} clips into the floor`);
  assert(bounds.max.y > 1 && bounds.max.y < 2.6, `${kind} implausible height`);
  return [...bounds.min, ...bounds.max].map((v) => +v.toFixed(3));
}

async function exportSet() {
  fs.mkdirSync(dest, { recursive: true });
  const guide = [
    '猛攻我推\u3000/\u3000五星街\u3000·\u3000应援怪模型集',
    '',
    '六只均由游戏内的原创骨骼模型导出，单个 GLB 已包含颜色、骨骼和动作。直接拖入支持蒙皮动画和顶点色的 glTF 2.0 查看器即可，也可在 Blender 中导入。',
    '以米为单位，Y 轴向上，初始朝向为 +Z。Walk 为原地循环。招式只记录角色动作，位移、攻击判定、飞行道具和地面预警由游戏负责。',
    '动作可在查看器中单独切换。',
    '',
  ];
  const descriptions = await Promise.all(
    species.map(async (kind, i) => {
      const start = performance.now();
      const figure = fanModel(kind);
      const buildMs = performance.now() - start;
      const { mesh } = figure;
      mesh.userData.supporter = supporters[kind];
      mesh.userData.resident = names[supporters[kind]];
      const twin = fanModel(kind);
      assert.equal(twin.mesh.geometry, mesh.geometry);
      assert.notEqual(twin.mesh.skeleton, mesh.skeleton);
      twin.mesh.skeleton.dispose();
      twin.material.dispose();
      const count = mesh.skeleton.bones.length;
      const triangles = mesh.geometry.index.count / 3;
      const entries = actions
        .filter((act) => act !== 'Close' || kind !== 'pup')
        .map((action) => bake(figure, kind, action));
      const sample = asFan(actor('imp', point(0, 0), 2), kind);
      figure.pulse(sample, 1.12);
      mesh.updateMatrixWorld(true);
      const buffer = await new GLTFExporter().parseAsync(mesh, {
        binary: true,
        trs: true,
        animations: entries.map((e) => e.clip),
      });
      const filename = `0${i + 1}-${fans[kind].name}.glb`;
      const target = path.join(dest, filename);
      fs.writeFileSync(target, Buffer.from(buffer));
      const bounds = await inspect(target, entries, count, triangles, kind);
      const list = entries.map(({ clip, name }) => `${clip.name} ${name}`).join('\u3000');
      console.log(
        filename,
        triangles,
        'triangles',
        count,
        'bones',
        entries.length,
        'clips',
        `${Math.round(buildMs)}ms`,
        bounds,
      );
      mesh.skeleton.dispose();
      figure.material.dispose();
      return [
        `${filename}\u3000应援 ${names[supporters[kind]]}\u3000${count} 根骨骼\u3000${triangles} 个三角面`,
        `  ${list}`,
        '',
      ];
    }),
  );
  guide.push(...descriptions.flat());
  fs.writeFileSync(path.join(dest, '模型与动作说明.txt'), `\uFEFF${guide.join('\r\n')}`);
}
exportSet().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
