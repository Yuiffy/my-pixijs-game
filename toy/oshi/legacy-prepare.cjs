// From the repository root: node toy/oshi/legacy-prepare.cjs [original Tripo folder]
// The default input is output/tripo-characters. Dependencies are listed in sui-prepare.cjs.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { createHash } = require('node:crypto');
const { createRequire } = require('node:module');
const path = require('node:path');
const { separateSneakers, writeWeights, softenCloth } = require('./crew-prepare.cjs');

const dep = createRequire(path.resolve('tmp/oshi/package.json'));
const { NodeIO } = dep('@gltf-transform/core');
const { ALL_EXTENSIONS } = dep('@gltf-transform/extensions');
const { MeshoptEncoder, MeshoptDecoder } = dep('meshoptimizer');
const sharp = dep('sharp');
const originals = {
  mofu: ['06-mofu/mofu-v2-rigged.glb', '26955d61a622289325fd57aa73d33f44f6d5e677f53d4d3752a54e9e89a46773'],
  nagisa: ['07-nagisa/nagisa-rigged.glb', 'e1fcd35239525a029aed41d17bc5b591e5ba2cb324f4050d4a73a7d8b41894be'],
};

// Both models face +X. Each shoe needs its own leg's joints even where the
// two sources touch at rest. Keep all original joint names and bind matrices.
function fixFeet(primitive, joints, role) {
  const center = role === 'mofu' ? -0.009 : 0;
  if (role === 'mofu') separateSneakers(primitive, center);
  const p = primitive.getAttribute('POSITION');
  const ids = primitive.getAttribute('JOINTS_0');
  const weights = primitive.getAttribute('WEIGHTS_0');
  const tags = joints.map((j) => j.getName().replace('mixamorig:', ''));
  for (let i = 0; i < p.getCount(); i++) {
    const [, y, z] = p.getElement(i, []);
    if (y > 0.225) continue;
    const side = z < center ? 'Left' : 'Right';
    const original = ids.getElement(i, []);
    const corrected = new Map();
    let changed = false;
    weights.getElement(i, []).forEach((weight, k) => {
      if (!weight) return;
      const bone = tags.indexOf(tags[original[k]].replace(/^(Left|Right)/, side));
      if (bone !== original[k]) changed = true;
      corrected.set(bone, (corrected.get(bone) || 0) + weight);
    });
    if (changed) writeWeights(ids, weights, i, corrected);
  }
}

// The original GLBs store four normalized bytes per vertex. Assign any
// rounding residue to the strongest influence so each row sums to 255.
function balanceWeights(primitive) {
  const values = primitive.getAttribute('WEIGHTS_0').getArray();
  assert(values instanceof Uint8Array);
  for (let i = 0; i < values.length; i += 4) {
    const total = values[i] + values[i + 1] + values[i + 2] + values[i + 3];
    if (total === 255) continue;
    assert(Math.abs(total - 255) <= 2);
    let strongest = i;
    for (let j = i + 1; j < i + 4; j++) if (values[j] > values[strongest]) strongest = j;
    values[strongest] += 255 - total;
  }
}

// The glTF writer elides rotations close to identity. Keep even the
// tiny toe/finger rest rotations from the source when re-encoding the mesh.
function keepRestPose(source, encoded) {
  const data = Buffer.from(encoded);
  const end = 20 + data.readUInt32LE(12);
  const original = JSON.parse(source.subarray(20, 20 + source.readUInt32LE(12)));
  const gltf = JSON.parse(data.subarray(20, end));
  const links = (node) => [node.name, node.children, node.mesh, node.skin];
  assert.deepEqual(gltf.nodes.map(links), original.nodes.map(links));
  gltf.nodes = original.nodes;
  const json = Buffer.from(JSON.stringify(gltf));
  const padding = Buffer.alloc((4 - (json.length % 4)) % 4, 32);
  const result = Buffer.concat([data.subarray(0, 20), json, padding, data.subarray(end)]);
  result.writeUInt32LE(result.length, 8);
  result.writeUInt32LE(json.length + padding.length, 12);
  return result;
}

// Reproduce pack.cjs's original JPEG settings without writing its model cache.
async function prepare(io, role) {
  const [name, hash] = originals[role];
  const file = path.join(process.argv[2] || 'output/tripo-characters', name);
  const source = fs.readFileSync(file);
  assert.equal(createHash('sha256').update(source).digest('hex'), hash, file);
  const doc = await io.readBinary(source);
  const root = doc.getRoot();
  const primitive = root.listMeshes()[0].listPrimitives()[0];
  const count = primitive.getIndices().getCount();
  const joints = root.listSkins()[0].listJoints();
  fixFeet(primitive, joints, role);
  if (role === 'mofu') softenCloth(primitive, joints, role);
  balanceWeights(primitive);
  await Promise.all(
    root.listTextures().map(async (tex) => {
      const base = tex === root.listMaterials()[0].getBaseColorTexture();
      const image = await sharp(tex.getImage())
        .resize({ width: base ? 1536 : 512, withoutEnlargement: true })
        .jpeg({ quality: base ? 90 : 80 })
        .toBuffer();
      tex.setImage(image).setMimeType('image/jpeg');
    }),
  );
  const result = keepRestPose(source, await io.writeBinary(doc));
  const check = (await io.readBinary(result)).getRoot();
  assert.equal(check.listMeshes()[0].listPrimitives()[0].getIndices().getCount(), count);
  assert.deepEqual(
    check
      .listSkins()[0]
      .listJoints()
      .map((n) => n.getName()),
    joints.map((n) => n.getName()),
  );
  assert.deepEqual(
    check.listSkins()[0].getInverseBindMatrices().getArray(),
    root.listSkins()[0].getInverseBindMatrices().getArray(),
  );
  assert.deepEqual(
    check.listNodes().map((n) => n.getMatrix()),
    root.listNodes().map((n) => n.getMatrix()),
  );
  return { role, result };
}

async function main() {
  await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready]);
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
    'meshopt.encoder': MeshoptEncoder,
    'meshopt.decoder': MeshoptDecoder,
  });
  const entries = await Promise.all(Object.keys(originals).map((role) => prepare(io, role)));
  const dest = 'toy/oshi/models';
  fs.mkdirSync(dest, { recursive: true });
  for (const { role, result } of entries) {
    fs.writeFileSync(path.join(dest, `${role}.glb`), result);
    console.log(role, result.byteLength, 'bytes');
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
