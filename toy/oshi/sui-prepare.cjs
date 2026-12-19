// From the repo root: node toy/oshi/sui-prepare.cjs "path/to/岁己地雷岁无外套双马尾glb.glb"
// This is an offline art conversion. pack.cjs only needs the resulting GLB.
// npm install --prefix tmp/oshi @gltf-transform/core@4.5.1 @gltf-transform/extensions@4.5.1 @gltf-transform/functions@4.5.1 meshoptimizer@1.3.0 sharp@0.35.6
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { createRequire } = require('node:module');

const dep = createRequire(path.resolve('tmp/oshi/package.json'));
const { NodeIO } = dep('@gltf-transform/core');
const { ALL_EXTENSIONS } = dep('@gltf-transform/extensions');
const { meshopt, weld } = dep('@gltf-transform/functions');
const { MeshoptEncoder, MeshoptDecoder } = dep('meshoptimizer');
const sharp = dep('sharp');
const original = 'd8f6c1707b08939b2e419a0d4d6dd8a6fe2ea9360c8b2720844d438d5048094f';

async function prepare() {
  assert(process.argv[2], 'Pass the original Tripo GLB file path as the first argument');
  const source = fs.readFileSync(process.argv[2]);
  assert.equal(
    createHash('sha256').update(source).digest('hex'),
    original,
    'Expected the original Tripo double ponytail export',
  );
  await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready]);
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
    'meshopt.encoder': MeshoptEncoder,
    'meshopt.decoder': MeshoptDecoder,
  });
  const doc = await io.readBinary(source);
  const root = doc.getRoot();
  const [anchor] = root.listScenes()[0].listChildren();
  assert.deepEqual(anchor.getRotation(), [0, 0, 0, 1]);
  // The source faces +Z. Rotate its common skin and mesh parent into the +X
  // convention used by the rest of the cast before the game's -90 degree yaw.
  anchor.setRotation([0, Math.SQRT1_2, 0, Math.SQRT1_2]);
  const texture = root.listMaterials()[0].getBaseColorTexture();
  const image = await sharp(texture.getImage())
    .resize({ width: 2048, withoutEnlargement: true })
    .jpeg({ quality: 90 })
    .toBuffer();
  texture.setImage(image).setMimeType('image/jpeg');
  await doc.transform(
    weld(),
    meshopt({ encoder: MeshoptEncoder, level: 'high', quantizePosition: 16, quantizeTexcoord: 14 }),
  );
  const result = await io.writeBinary(doc);
  const check = (await io.readBinary(result)).getRoot();
  const joints = check.listSkins()[0].listJoints();
  assert.equal(joints.length, 65);
  assert.equal(check.listMeshes()[0].listPrimitives()[0].getIndices().getCount(), 51418 * 3);
  assert.deepEqual(
    joints.map((j) => j.getName()),
    root
      .listSkins()[0]
      .listJoints()
      .map((j) => j.getName()),
  );
  const destination = 'toy/oshi/models/sui.glb';
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, result);
  console.log(destination, result.byteLength, 'bytes,', image.byteLength, 'texture bytes,', joints.length, 'joints');
}

prepare().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
