/** Adapt After Hours' rigid part pivots to the same +X bind space as the other operators. */
const dep = require('node:module').createRequire(require('node:path').resolve('tmp/oshi/package.json'));
const { NodeIO } = dep('@gltf-transform/core');
const { ALL_EXTENSIONS } = dep('@gltf-transform/extensions');
const { transformPrimitive, joinPrimitives, prune, weld, meshopt } = dep('@gltf-transform/functions');
const { MeshoptEncoder, MeshoptDecoder } = dep('meshoptimizer');
const { Matrix4, Vector3 } = require('three');
async function main() {
  await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready]);
  const io = new NodeIO()
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
  const doc = await io.read('public/games/after-hours/sui.glb');
  const root = doc.getRoot(),
    scene = root.listScenes()[0],
    buf = root.listBuffers()[0],
    old = root.listNodes();
  const bind = new Matrix4()
    .makeRotationY(Math.PI / 2)
    .scale(new Vector3(1, 1, 1).multiplyScalar(1 / 1.74))
    .setPosition(0, -0.015 / 1.74, 0);
  const skin = doc.createSkin(),
    bones = {},
    inv = [];
  function add(name, parent, point) {
    const v = new Vector3(...point).applyMatrix4(bind);
    inv.push(...new Matrix4().makeTranslation(-v.x, -v.y, -v.z).elements);
    const node = doc.createNode('mixamorig' + name);
    bones[name] = { node, point: v, index: inv.length / 16 - 1 };
    if (parent) bones[parent].node.addChild(node);
    else scene.addChild(node);
    node.setTranslation(
      v
        .clone()
        .sub(bones[parent]?.point || new Vector3())
        .toArray(),
    );
    skin.addJoint(node);
  }
  add('Hips', null, [0, 0.84, 0]);
  add('Spine', 'Hips', [0, 0.99, 0]);
  add('Spine1', 'Spine', [0, 1.09, 0]);
  add('Spine2', 'Spine1', [0, 1.18, 0]);
  add('Neck', 'Spine2', [0, 1.26, 0]);
  add('Head', 'Neck', [0, 1.31, 0]);
  const parts = { Sui_Head: 'Head', Sui_Body: 'Spine2' };
  for (const [s, sign, src] of [
    ['Left', 1, 'Right'],
    ['Right', -1, 'Left'],
  ]) {
    const chain = (name, parent, x, y, z = 0) =>
      add(s + name, parent === 'Hips' || parent === 'Spine2' ? parent : s + parent, [x * sign, y, z]);
    chain('Shoulder', 'Spine2', 0.064, 1.225);
    chain('Arm', 'Shoulder', 0.139, 1.245);
    chain('ForeArm', 'Arm', 0.174, 1.083, 0.007);
    chain('Hand', 'ForeArm', 0.178, 0.948, 0.016);
    for (const [i, key] of ['Index', 'Middle', 'Ring', 'Pinky', 'Thumb'].entries()) {
      for (let n = 1; n <= 3; n++) {
        const part = 'Hand' + key;
        const x = i === 4 ? 0.192 + 0.008 * (n - 1) : 0.178 + (1.5 - i) * 0.011;
        chain(
          part + n,
          n === 1 ? 'Hand' : part + (n - 1),
          x,
          i === 4 ? 0.921 - 0.01 * (n - 1) : 0.903 - 0.01 * (n - 1),
          0.024 + (n - 1) * 0.006,
        );
      }
    }
    chain('UpLeg', 'Hips', 0.066, 0.84);
    chain('Leg', 'UpLeg', 0.066, 0.459, 0.006);
    chain('Foot', 'Leg', 0.066, 0.08, 0.01);
    chain('ToeBase', 'Foot', 0.066, 0.04, 0.09);
    for (const [k, v] of Object.entries({
      Arm: 'Arm',
      Forearm: 'ForeArm',
      Hand: 'Hand',
      Leg: 'UpLeg',
      Shin: 'Leg',
    }))
      parts['Sui_' + src + k] = s + v;
  }
  const attr = (type, arr) => doc.createAccessor().setBuffer(buf).setType(type).setArray(arr);
  skin.setSkeleton(bones.Hips.node).setInverseBindMatrices(attr('MAT4', new Float32Array(inv)));
  const mesh = doc.createMesh('Blue beret'),
    batches = new Map();
  for (const n of old) {
    if (!n.getMesh()) continue;
    let p = n;
    while (p && !parts[p.getName()]) p = p.getParentNode();
    if (!p) throw Error(n.getName());
    const name = parts[p.getName()];
    for (const prim of n.getMesh().listPrimitives()) {
      for (const target of prim.listTargets()) prim.removeTarget(target);
      transformPrimitive(prim, bind.clone().multiply(new Matrix4().fromArray(n.getWorldMatrix())).elements);
      const pos = prim.getAttribute('POSITION'),
        j = new Uint16Array(pos.getCount() * 4),
        w = new Float32Array(j.length);
      for (let i = 0; i < pos.getCount(); i++) {
        const y = pos.getElement(i, [])[1] * 1.74 + 0.015;
        if (n.getParentNode().getName().endsWith('Hair')) {
          const v = pos.getElement(i, []);
          const t = Math.min(1, Math.max(0, (1.45 - y) / 0.4));
          v[0] -= 0.095 * t;
          v[2] *= 1 + 0.17 * t;
          pos.setElement(i, v);
        }
        let id = name;
        if (name.endsWith('Leg') && !name.endsWith('UpLeg') && y < 0.12) id = name.replace('Leg', 'Foot');
        if (name.endsWith('Hand')) {
          const x = Math.abs(pos.getElement(i, [])[2]) * 1.74;
          const thumb = x > 0.202 && y > 0.893;
          if (y < 0.903 || thumb) {
            const f = thumb
              ? 'Thumb'
              : ['Index', 'Middle', 'Ring', 'Pinky'][
                  Math.max(0, Math.min(3, Math.round(1.5 - (x - 0.178) / 0.011)))
                ];
            id = name + f + Math.max(1, Math.min(3, 1 + Math.floor(((thumb ? 0.921 : 0.903) - y) * 100)));
          }
        }
        j[4 * i] = bones[id].index;
        w[4 * i] = 1;
        if (name === 'Spine2') {
          const t = Math.max(0, Math.min(3, (y - 0.945) * 11.5)),
            a = Math.min(2, Math.floor(t));
          j[4 * i] = a;
          j[4 * i + 1] = a + 1;
          w[4 * i] = 1 - (t - a);
          w[4 * i + 1] = t - a;
        }
      }
      prim.setAttribute('JOINTS_0', attr('VEC4', j)).setAttribute('WEIGHTS_0', attr('VEC4', w));
      const k = prim.getMaterial().getName() + prim.listSemantics().sort().join();
      if (!batches.has(k)) batches.set(k, []);
      batches.get(k).push(prim);
    }
  }
  for (const group of batches.values())
    mesh.addPrimitive(group.length === 1 ? group[0] : joinPrimitives(group));
  for (const n of old) n.dispose();
  scene.addChild(doc.createNode('Sui_Blue').setMesh(mesh).setSkin(skin));
  await doc.transform(
    prune(),
    weld(),
    meshopt({ encoder: MeshoptEncoder, level: 'high', quantizePosition: 16 }),
  );
  await io.write('toy/oshi/models/sui-blue.glb', doc);
  console.log('blue', root.listSkins()[0].listJoints().length, mesh.listPrimitives().length);
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
