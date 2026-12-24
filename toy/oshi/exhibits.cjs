// node toy/oshi/exhibits.cjs <tripo3d root containing the local library and two hat textures>
const fs = require('node:fs');
const path = require('node:path');
const dep = require('node:module').createRequire(path.resolve('tmp/oshi/package.json'));
const { Document, NodeIO, Accessor } = dep('@gltf-transform/core');
const { ALL_EXTENSIONS } = dep('@gltf-transform/extensions');
const { prune, weld, simplify, meshopt, dequantize, transformPrimitive } = dep('@gltf-transform/functions');
const { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } = dep('meshoptimizer');
const sharp = dep('sharp');
const root = process.argv[2],
  lib = path.join(root, 'MCP-library-20261202-1212');
const dest = 'toy/oshi/models/exhibits';
async function hat(file, stem) {
  const T = await import('three');
  global.window = { URL };
  const { FBXLoader } = await import('three/addons/loaders/FBXLoader.js');
  T.TextureLoader.prototype.load = () => new T.Texture();
  const bytes = fs.readFileSync(file);
  const group = new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length), '');
  group.updateMatrixWorld();
  const doc = new Document();
  doc.createBuffer();
  const scene = doc.createScene();
  const tex = doc
    .createTexture()
    .setMimeType('image/jpeg')
    .setImage(fs.readFileSync(path.join(root, stem + '_Color.jpg')));
  const mat = doc.createMaterial().setBaseColorTexture(tex);
  group.traverse((m) => {
    if (!m.isMesh) return;
    const geo = m.geometry.clone().applyMatrix4(m.matrixWorld);
    const prim = doc.createPrimitive().setMaterial(mat);
    for (const [id, name] of [
      ['POSITION', 'position'],
      ['NORMAL', 'normal'],
      ['TEXCOORD_0', 'uv'],
    ]) {
      const a = geo.attributes[name];
      if (name === 'uv') for (let i = 0; i < a.count; i++) a.setY(i, 1 - a.getY(i));
      prim.setAttribute(
        id,
        doc
          .createAccessor()
          .setType(a.itemSize === 2 ? Accessor.Type.VEC2 : Accessor.Type.VEC3)
          .setArray(a.array),
      );
    }
    if (geo.index) prim.setIndices(doc.createAccessor().setType('SCALAR').setArray(geo.index.array));
    scene.addChild(doc.createNode().setMesh(doc.createMesh().addPrimitive(prim)));
  });
  return doc;
}
async function main() {
  await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);
  fs.mkdirSync(dest, { recursive: true });
  const io = new NodeIO()
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
  for (const [id, stem] of [
    [63, 'sui_cat_hat_reference'],
    [64, 'cat_hat_game'],
    [21, 'izayoi'],
    [40, 'sumi'],
    [42, 'harei'],
    [44, 'rhea'],
    [60, 'shiori'],
  ]) {
    const file = path.join(
      lib,
      fs.readdirSync(lib).find((f) => f.startsWith(id + '_') && /\.(glb|fbx)$/.test(f)),
    );
    const doc = id >= 63 ? await hat(file, stem) : await io.read(file);
    const r = doc.getRoot();
    await doc.transform(dequantize());
    for (const node of r.listNodes())
      if (node.getSkin()) {
        const skin = node.getSkin();
        const mesh = node.getMesh();
        const joint = skin.listJoints()[0];
        const T = await import('three');
        const bind = new T.Matrix4()
          .fromArray(joint.getWorldMatrix())
          .multiply(new T.Matrix4().fromArray(skin.getInverseBindMatrices().getElement(0, [])));
        for (const prim of mesh.listPrimitives()) {
          prim.setAttribute('JOINTS_0', null).setAttribute('WEIGHTS_0', null);
          transformPrimitive(prim, bind.toArray());
        }
        node.setSkin(null);
        node.setMatrix(new T.Matrix4().toArray());
      }
    for (const m of r.listMaterials())
      m.setNormalTexture(null).setMetallicRoughnessTexture(null).setMetallicFactor(0).setRoughnessFactor(0.65);
    await doc.transform(
      prune(),
      weld(),
      simplify({ simplifier: MeshoptSimplifier, ratio: id >= 63 ? 0.42 : 0.14, error: 0.005 }),
    );
    for (const t of r.listTextures())
      t.setImage(
        await sharp(t.getImage()).resize(512, 512, { fit: 'inside' }).jpeg({ quality: 88 }).toBuffer(),
      ).setMimeType('image/jpeg');
    await doc.transform(meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
    const bytes = await io.writeBinary(doc);
    if (!r.listMeshes().length) throw Error('empty model');
    fs.writeFileSync(dest + '/' + stem + '.glb', bytes);
    console.log(stem, bytes.length);
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
