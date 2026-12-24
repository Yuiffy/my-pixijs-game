const path = require('node:path');
const dep = require('node:module').createRequire(path.resolve('tmp/oshi/package.json'));
const { NodeIO } = dep('@gltf-transform/core');
const { ALL_EXTENSIONS } = dep('@gltf-transform/extensions');
const { meshopt, weld } = dep('@gltf-transform/functions');
const { MeshoptEncoder, MeshoptDecoder } = dep('meshoptimizer');
const sharp = dep('sharp');
async function main() {
  await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready]);
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
    'meshopt.encoder': MeshoptEncoder,
    'meshopt.decoder': MeshoptDecoder,
  });
  for (const name of ['rose', 'pony', 'jirai']) {
    const doc = await io.read('tmp/oshi/wardrobe/' + name + '.glb');
    for (const t of doc.getRoot().listTextures()) {
      const img = await sharp(t.getImage())
        .resize({ width: 2048, withoutEnlargement: true })
        .jpeg({ quality: 92, chromaSubsampling: '4:4:4' })
        .toBuffer();
      t.setImage(img).setMimeType('image/jpeg');
    }
    await doc.transform(
      weld(),
      meshopt({
        encoder: MeshoptEncoder,
        level: 'high',
        quantizePosition: 16,
        quantizeTexcoord: 14,
      }),
    );
    const file = 'toy/oshi/models/sui-' + name + '.glb';
    await io.write(file, doc);
    const root = (await io.read(file)).getRoot();
    console.log(file, root.listSkins()[0].listJoints().length);
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
