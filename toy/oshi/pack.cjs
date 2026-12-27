const sequential = require('./serial.cjs');
// Run from repository root. Keep all dependencies in tmp/oshi.
const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const { createHash } = require('node:crypto');

const dep = createRequire(path.resolve('tmp/oshi/package.json'));
const sharp = dep('sharp');
const esbuild = dep('esbuild');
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
  const file = `${source}${f}.glb`;
  const dest = `tmp/oshi/${name}.glb`;
  // A clean checkout can reuse the published GLBs without the local Tripo archive.
  if (!fs.existsSync(file)) {
    const entry = 'public/games/oshi/play.html';
    if (fs.existsSync(entry)) {
      const doc = fs.readFileSync(entry, 'utf8');
      const match = doc.match(/const assets=(\{.*?\});<\/script>/);
      const url = match && JSON.parse(match[1])[name];
      if (
        url &&
        url.startsWith(`./assets/models/${name}.`) &&
        /^\.\/assets\/models\/[\w-]+\.[a-f0-9]{20}\.glb$/.test(url)
      ) {
        const bytes = fs.readFileSync(path.join(path.dirname(entry), url));
        if (digest(bytes) === url.split('.').at(-2)) return bytes;
      }
    }
    throw Error(`Missing original and published GLB for ${name}`);
  }
  if (fs.existsSync(dest) && fs.statSync(dest).mtimeMs > fs.statSync(file).mtimeMs) return fs.readFileSync(dest);
  const b = fs.readFileSync(file);
  const end = 20 + b.readUInt32LE(12);
  const g = JSON.parse(b.subarray(20, end));
  const bin = b.subarray(end + 8);
  const chunks = [];
  let offset = 0;
  const views = g.bufferViews.map((v) => v.extensions?.EXT_meshopt_compression || v).filter((v) => v.buffer === 0);
  await sequential(views, async (v) => {
    let part = bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength);
    const img = g.images.find((i) => g.bufferViews[i.bufferView] === v);
    if (img) {
      const color =
        g.textures[g.materials[0].pbrMetallicRoughness.baseColorTexture.index].source === g.images.indexOf(img);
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
  });
  g.buffers[0].byteLength = offset;
  const json = pad(Buffer.from(JSON.stringify(g)), 32);
  const header = Buffer.from(b.subarray(0, 20));
  const binHead = Buffer.from(b.subarray(end, end + 8));
  header.writeUInt32LE(28 + offset + json.length, 8);
  header.writeUInt32LE(json.length, 12);
  binHead.writeUInt32LE(offset);
  const result = Buffer.concat([header, json, binHead, ...chunks]);
  fs.writeFileSync(dest, result);
  console.log(name, result.length);
  return result;
}
// Only the tiny HTML manifest changes when an individual asset is replaced.
// Hash the exact output bytes, independent of build path and timestamps.
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex').slice(0, 20);
function publishWeb(data, code, shell) {
  const root = 'public/games/oshi';
  const entry = `${root}/play.html`;
  const old = fs.existsSync(entry) ? fs.readFileSync(entry, 'utf8') : '';
  const manifest = {};
  const sizes = new Map();
  function emit(folder, name, ext, bytes) {
    const hash = digest(bytes);
    const dir = `${root}/assets/${folder}`;
    const file = `${name.replace(/[^a-zA-Z0-9_-]+/g, '-')}.${hash}.${ext}`;
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(`${dir}/${file}`, bytes);
    const url = `./assets/${folder}/${file}`;
    sizes.set(url, bytes.length);
    return url;
  }
  for (const [key, value] of Object.entries(data)) {
    const image = value.startsWith('data:image/');
    const phone = key.startsWith('phone/');
    const folder = image
      ? key.startsWith('heads/')
        ? 'heads'
        : 'textures'
      : phone
        ? 'phone'
        : key.startsWith('exhibits/')
          ? 'exhibits'
          : 'models';
    const ext = image ? (value.startsWith('data:image/webp') ? 'webp' : 'jpg') : phone ? 'mp3' : 'glb';
    const base = path.parse(key).name;
    const bytes = Buffer.from(value.slice(value.indexOf(',') + 1), 'base64');
    manifest[key] = emit(folder, base, ext, bytes);
  }
  const script = emit('runtime', 'game', 'js', Buffer.from(code));
  // Leave the portable and web shells byte-identical up to the manifest.
  const html = `${shell}<script>const assets=${JSON.stringify(manifest)};</script><script src="${script}"></script></body></html>`;
  fs.writeFileSync(`${entry}.tmp`, html);
  fs.renameSync(`${entry}.tmp`, entry);
  // Retire only unchanged generated files referenced by the previous manifest.
  const pattern =
    /\.\/assets\/(?:runtime|models|textures|heads|exhibits|phone)\/[\w-]+\.([a-f0-9]{20})\.(?:glb|jpg|webp|mp3|js)"/g;
  for (const [quoted, hash] of old.matchAll(pattern)) {
    const url = quoted.slice(0, -1);
    const file = path.join(root, url);
    if (!sizes.has(url) && fs.existsSync(file) && digest(fs.readFileSync(file)) === hash) fs.unlinkSync(file);
  }
  console.log('web', {
    files: sizes.size,
    shell: Buffer.byteLength(html),
    total: [...sizes.values()].reduce((a, b) => a + b, Buffer.byteLength(html)),
    largest: Math.max(...sizes.values()),
  });
}
async function pack() {
  const data = {
    sui: fs.readFileSync('toy/oshi/models/sui-rose.glb').toString('base64'),
    ...Object.fromEntries(
      ['pony', 'jirai', 'blue', 'cat'].map((k) => [
        `sui-${k}`,
        fs.readFileSync(`toy/oshi/models/sui-${k}.glb`).toString('base64'),
      ]),
    ),
  };
  await sequential(Object.entries(glbs), async ([name, f]) => {
    const local = `toy/oshi/models/${name}.glb`;
    const repaired = ['mofu', 'nagisa'].includes(name) && fs.existsSync(local);
    data[name] = (repaired ? fs.readFileSync(local) : await optimize(name, f)).toString('base64');
  });
  if (process.argv.includes('--models')) return;
  for (const file of fs.readdirSync('toy/oshi/models/exhibits')) {
    if (file.endsWith('.glb')) data[`exhibits/${file}`] = fs.readFileSync(`toy/oshi/models/exhibits/${file}`).toString('base64');
  }
  for (const file of fs.readdirSync('toy/oshi/models/crew')) {
    if (!file.endsWith('.glb')) continue;
    const name = file.slice(0, -4);
    if (name in data) throw Error(`Duplicate model ${name}`);
    data[name] = fs.readFileSync(`toy/oshi/models/crew/${file}`).toString('base64');
  }
  for (const file of fs.readdirSync('toy/oshi/phone')) {
    if (file.endsWith('.mp3')) data[`phone/${file.slice(0, -4)}`] = fs.readFileSync(`toy/oshi/phone/${file}`).toString('base64');
  }
  for (const file of fs.readdirSync('toy/oshi/heads')) {
    if (!file.endsWith('.webp')) continue;
    if (file === 'sui.webp') continue;
    const key = `heads/${file === 'sui-rose.webp' ? 'sui.webp' : file}`;
    data[key] = `data:image/webp;base64,${fs.readFileSync(`toy/oshi/${key}`).toString('base64')}`;
  }
  const ids = Object.keys(data).filter((k) => !k.includes('/'));
  if (ids.length !== 33 || ids.some((k) => !['cookie', 'imp'].includes(k) && !data[`heads/${k}.webp`])) {
    throw new Error('Expected the player, the boss, and 31 operators with matching portraits.');
  }
  await sequential(['toy/extra-seat/maps', 'toy/oshi/textures'], (dir) => sequential(fs.readdirSync(dir), async (file) => {
      if (!/\.(png|jpg|webp)$/.test(file)) return;
      const full = `${dir}/${file}`;
      // The distant bank projects into a small part of the view, even at
      // 1440p. Keep the original photographs here, ship smaller mip sources.
      if (/^jiang-(jiahe|panlong|wenhui)\.jpg$/.test(file)) {
        const bytes = await sharp(full)
          .resize({ width: 1280, withoutEnlargement: true })
          .webp({ quality: 82 })
          .toBuffer();
        data[file] = `data:image/webp;base64,${bytes.toString('base64')}`;
      } else if (['branch.png', 'menu48.png', 'storefront48.png', 'snacks50.png', 'shopping50.png'].includes(file)) data[file] =
          `data:image/webp;base64,${(await sharp(full).webp({ quality: 89 }).toBuffer()).toString('base64')}`;
      else data[file] =
          `data:image/jpeg;base64,${(await sharp(full).jpeg({ quality: 92 }).toBuffer()).toString('base64')}`;
    }),);
  await sequential(fs.readdirSync('toy/oshi/stills'), async (name) => {
    if (!name.endsWith('.jpg')) return;
    const bytes = await sharp(`toy/oshi/stills/${name}`).resize(540).jpeg({ quality: 88 }).toBuffer();
    data[name] = `data:image/jpeg;base64,${bytes.toString('base64')}`;
  });
  const code = esbuild.buildSync({
    entryPoints: ['toy/oshi/main.ts'],
    bundle: true,
    minify: true,
    legalComments: 'inline',
    write: false,
  }).outputFiles[0].text;
  const shell = fs
    .readFileSync('toy/oshi/index.html', 'utf8')
    .split('</body>')[0]
    .replace(/<style>([\s\S]*?)<\/style>/, (tag, css) => {
      const clean = esbuild.transformSync(css, { loader: 'css', minifyWhitespace: true });
      if (clean.warnings.length) throw Error(clean.warnings[0].text);
      return `<style>${clean.code}</style>`;
    });
  if (process.argv.includes('--web')) publishWeb(data, code, shell);
  const html = `${shell}<script>const assets=${JSON.stringify(data)};${code}</script></body></html>`;
  const out = 'output/oshi/';
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(`${out}current.tmp`, html);
  fs.renameSync(`${out}current.tmp`, `${out}${process.argv.includes('--release') ? 'play' : 'dev'}.html`);
  console.log('MB', html.length / 1e6);
}
pack().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
