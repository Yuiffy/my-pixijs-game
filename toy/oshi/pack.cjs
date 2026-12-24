// Run from repository root. Keep all dependencies in tmp/oshi.
const fs = require('node:fs'),
  path = require('node:path');
const dep = (n) => require(require.resolve(n, { paths: [path.resolve('tmp/oshi'), process.cwd()] }));
const sharp = dep('sharp'),
  esbuild = dep('esbuild');
const source = 'output/tripo-characters/';
const glbs = {
  cookie: '03-biscuit-person/biscuit-person-rigged',
  shiori: '01-shiori/shiori-no-umbrella-v2-rigged',
  otter: '02-tatakan/tatakan-otter-textured',
  imp: '04-devil-biscuit/devil-biscuit-textured',
  nana: '08-nana7mi/nana7mi-rigged',
  mofu: '06-mofu/mofu-v2-rigged',
  mizuki: '05-mizuki/mizuki-rigged',
  nagisa: '07-nagisa/nagisa-rigged',
};
const pad = (b, c = 0) => Buffer.concat([b, Buffer.alloc((4 - (b.length % 4)) % 4, c)]);
async function optimize(name, f) {
  const file = source + f + '.glb',
    dest = 'tmp/oshi/' + name + '.glb';
  if (fs.existsSync(dest) && fs.statSync(dest).mtimeMs > fs.statSync(file).mtimeMs)
    return fs.readFileSync(dest);
  const b = fs.readFileSync(file),
    end = 20 + b.readUInt32LE(12),
    g = JSON.parse(b.subarray(20, end)),
    bin = b.subarray(end + 8);
  let chunks = [],
    offset = 0;
  const views = g.bufferViews
    .map((v) => v.extensions?.EXT_meshopt_compression || v)
    .filter((v) => v.buffer === 0);
  for (const v of views) {
    let part = bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength);
    const img = g.images.find((i) => g.bufferViews[i.bufferView] === v);
    if (img) {
      const color =
        g.textures[g.materials[0].pbrMetallicRoughness.baseColorTexture.index].source ===
        g.images.indexOf(img);
      part = await sharp(part)
        .resize({ width: color ? 1536 : 512, withoutEnlargement: true })
        .jpeg({ quality: color ? 90 : 80 })
        .toBuffer();
      img.mimeType = 'image/jpeg';
    }
    v.byteLength = part.length;
    v.byteOffset = offset;
    chunks.push(pad(part));
    offset += chunks.at(-1).length;
  }
  g.buffers[0].byteLength = offset;
  const json = pad(Buffer.from(JSON.stringify(g)), 32),
    header = Buffer.from(b.subarray(0, 20)),
    binHead = Buffer.from(b.subarray(end, end + 8));
  header.writeUInt32LE(28 + offset + json.length, 8);
  header.writeUInt32LE(json.length, 12);
  binHead.writeUInt32LE(offset);
  const result = Buffer.concat([header, json, binHead, ...chunks]);
  fs.writeFileSync(dest, result);
  console.log(name, result.length);
  return result;
}
async function pack() {
  const data = {
    sui: fs.readFileSync('toy/oshi/models/sui-rose.glb').toString('base64'),
    ...Object.fromEntries(
      ['pony', 'jirai', 'blue', 'cat'].map((k) => [
        'sui-' + k,
        fs.readFileSync('toy/oshi/models/sui-' + k + '.glb').toString('base64'),
      ]),
    ),
  };
  for (const [name, f] of Object.entries(glbs)) {
    const local = 'toy/oshi/models/' + name + '.glb';
    const repaired = ['mofu', 'nagisa'].includes(name) && fs.existsSync(local);
    data[name] = (repaired ? fs.readFileSync(local) : await optimize(name, f)).toString('base64');
  }
  if (process.argv.includes('--models')) return;
  for (const file of fs.readdirSync('toy/oshi/models/exhibits')) {
    if (file.endsWith('.glb')) data['exhibits/' + file] = fs.readFileSync('toy/oshi/models/exhibits/' + file).toString('base64');
  }
  for (const file of fs.readdirSync('toy/oshi/models/crew')) {
    if (!file.endsWith('.glb')) continue;
    const name = file.slice(0, -4);
    if (name in data) throw Error('Duplicate model ' + name);
    data[name] = fs.readFileSync('toy/oshi/models/crew/' + file).toString('base64');
  }
  for (const file of fs.readdirSync('toy/oshi/phone')) {
    if (file.endsWith('.mp3')) data['phone/' + file.slice(0,-4)] = fs.readFileSync('toy/oshi/phone/'+file).toString('base64');
  }
  for (const file of fs.readdirSync('toy/oshi/heads')) {
    if (!file.endsWith('.webp')) continue;
    if (file === 'sui.webp') continue;
    const key = 'heads/' + (file === 'sui-rose.webp' ? 'sui.webp' : file);
    data[key] = 'data:image/webp;base64,' + fs.readFileSync('toy/oshi/' + key).toString('base64');
  }
  const ids = Object.keys(data).filter((k) => !k.includes('/'));
  if (ids.length !== 33 || ids.some((k) => !['cookie', 'imp'].includes(k) && !data['heads/' + k + '.webp'])) {
    throw new Error('Expected the player, the boss, and 31 operators with matching portraits.');
  }
  for (const dir of ['toy/extra-seat/maps', 'toy/oshi/textures'])
    for (const file of fs.readdirSync(dir)) {
      if (!/\.(png|jpg|webp)$/.test(file)) continue;
      const full = dir + '/' + file;
      if (file === 'branch.png')
        data[file] =
          'data:image/webp;base64,' + (await sharp(full).webp({ quality: 89 }).toBuffer()).toString('base64');
      else
        data[file] =
          'data:image/jpeg;base64,' + (await sharp(full).jpeg({ quality: 92 }).toBuffer()).toString('base64');
    }
  for (const name of fs.readdirSync('toy/oshi/stills')) {
    if (!name.endsWith('.jpg')) continue;
    data[name] =
      'data:image/jpeg;base64,' +
      (
        await sharp('toy/oshi/stills/' + name)
          .resize(540)
          .jpeg({ quality: 88 })
          .toBuffer()
      ).toString('base64');
  }
  const code = esbuild.buildSync({
    entryPoints: ['toy/oshi/main.ts'],
    bundle: true,
    minify: true,
    legalComments: 'inline',
    write: false,
  }).outputFiles[0].text;
  const html =
    fs.readFileSync('toy/oshi/index.html', 'utf8').split('</body>')[0] +
    '<script>const assets=' +
    JSON.stringify(data) +
    ';' +
    code +
    '</script></body></html>';
  const out = 'output/oshi/';
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(out + 'current.tmp', html);
  fs.renameSync(out + 'current.tmp', out + (process.argv.includes('--release') ? 'play' : 'dev') + '.html');
  console.log('MB', html.length / 1e6);
}
pack().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
