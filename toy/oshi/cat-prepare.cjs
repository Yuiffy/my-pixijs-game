/** Bind the Tripo cat-hat FBX after neutral GLB export in Blender. */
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
  const doc = await io.read('tmp/oshi/cat.glb');
  const root = doc.getRoot(),
    scene = root.listScenes()[0],
    buf = root.listBuffers()[0],
    old = root.listNodes();
  const sceneNode = old[0];
  const mesh = sceneNode.getMesh();
  const bind = new Matrix4().makeTranslation(-0.245, 0.499756, 0);
  const skin = doc.createSkin(),
    bones = {},
    inv = [];
  function add(name, parent, point) {
    const v = new Vector3(...point);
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

  add('Hips', null, [0.006, 0.52, 0]);
  add('Spine', 'Hips', [0.009, 0.594, 0]);
  add('Spine1', 'Spine', [0.01, 0.651, 0]);
  add('Spine2', 'Spine1', [0.009, 0.716, 0]);
  add('Neck', 'Spine2', [0.008, 0.759, 0]);
  add('Head', 'Neck', [0.008, 0.79, 0]);
  for (const [s, d] of [
    ['Left', -1],
    ['Right', 1],
  ]) {
    const chain = (name, parent, x, y, z) =>
      add(s + name, parent === 'Hips' || parent === 'Spine2' ? parent : s + parent, [x, y, z * d]);
    chain('Shoulder', 'Spine2', 0.005, 0.73, 0.04);
    chain('Arm', 'Shoulder', 0.005, 0.722, 0.09);
    chain('ForeArm', 'Arm', 0, 0.644, 0.161);
    chain('Hand', 'ForeArm', 0, 0.57, 0.225);
    for (const [i, key] of ['Index', 'Middle', 'Ring', 'Pinky', 'Thumb'].entries()) {
      const part = 'Hand' + key;
      for (let n = 1; n <= 3; n++) {
        const dist = (n - 1) * 0.009;
        const t = i === 4 ? 0.023 : 0.014 - i * 0.009;
        chain(part + n, n === 1 ? 'Hand' : part + (n - 1), t, 0.544 - dist, 0.247 + dist);
      }
    }
    chain('UpLeg', 'Hips', 0, 0.517, 0.046);
    chain('Leg', 'UpLeg', 0, 0.293, 0.048);
    chain('Foot', 'Leg', -0.009, 0.068, 0.044);
    chain('ToeBase', 'Foot', 0.049, 0.03, 0.044);
  }
  const attr = (type, arr) => doc.createAccessor().setBuffer(buf).setType(type).setArray(arr);
  skin.setSkeleton(bones.Hips.node).setInverseBindMatrices(attr('MAT4', new Float32Array(inv)));
  sceneNode.setSkin(skin);
  const smooth = (x, a, b) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  for (const prim of mesh.listPrimitives()) {
    transformPrimitive(prim, bind.elements);
    const pos = prim.getAttribute('POSITION'),
      j = new Uint16Array(pos.getCount() * 4),
      w = new Float32Array(j.length);
    for (let i = 0; i < pos.getCount(); i++) {
      const [x, y, z] = pos.getElement(i, []),
        r = Math.abs(z),
        s = z < 0 ? 'Left' : 'Right';
      const mix = (a, b, t) => {
        j[4 * i] = bones[a].index;
        j[4 * i + 1] = bones[b].index;
        w[4 * i] = 1 - t;
        w[4 * i + 1] = t;
      };
      if (y > 0.778 || (y > 0.759 && r > 0.068 && x > -0.107)) mix('Neck', 'Head', smooth(y, 0.766, 0.79));
      else if (y > 0.49 && y < 0.758 && x > -0.064 && r > Math.max(0.07, 0.078 + (0.7 - y) * 0.6)) {
        const k = r - y;
        if (k < -0.53) mix('Spine2', s + 'Arm', smooth(r, 0.067, 0.113));
        else if (k < -0.415) mix(s + 'Arm', s + 'ForeArm', smooth(k, -0.53, -0.445));
        else if (k < -0.3) mix(s + 'ForeArm', s + 'Hand', smooth(k, -0.376, -0.321));
        else {
          const f = ['Index', 'Middle', 'Ring', 'Pinky'][
            Math.min(3, Math.max(0, Math.round((0.014 - x) / 0.009)))
          ];
          const id = s + 'Hand' + f + Math.min(3, Math.max(1, 1 + Math.floor((k + 0.298) / 0.018)));
          mix(s + 'Hand', id, smooth(k, -0.3, -0.261));
        }
      } else if (y < 0.55) {
        if (y < 0.185) mix(s + 'Foot', s + 'Leg', smooth(y, 0.052, 0.097));
        else if (y < 0.41) mix(s + 'Leg', s + 'UpLeg', smooth(y, 0.259, 0.325));
        else mix(s + 'UpLeg', 'Hips', Math.max(smooth(y, 0.49, 0.55), 1 - smooth(r, 0, 0.032)));
      } else if (y < 0.61) mix('Hips', 'Spine', smooth(y, 0.55, 0.61));
      else if (y < 0.675) mix('Spine', 'Spine1', smooth(y, 0.61, 0.675));
      else if (y < 0.739) mix('Spine1', 'Spine2', smooth(y, 0.675, 0.739));
      else mix('Spine2', 'Neck', smooth(y, 0.739, 0.779));
    }
    prim.setAttribute('JOINTS_0', attr('VEC4', j)).setAttribute('WEIGHTS_0', attr('VEC4', w));
  }
  await doc.transform(
    prune(),
    weld(),
    meshopt({ encoder: MeshoptEncoder, level: 'high', quantizePosition: 16 }),
  );
  await io.write('toy/oshi/models/sui-cat.glb', doc);
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
