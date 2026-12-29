// Run after packing. Exercise the game's own byte reader without opening a
// speaker or a browser, including the embedded and truncated-response paths.
const fs = require('node:fs');
const sequential = require('./serial.cjs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const dep = require('node:module').createRequire(path.resolve('tmp/oshi/package.json'));

const out = path.resolve('tmp/oshi/phone-reader.cjs');
dep('esbuild').buildSync({ entryPoints: ['toy/oshi/resources.ts'], bundle: true, platform: 'node', outfile: out });
const { binaryAsset } = dep(out);
const root = path.resolve('public/games/oshi');
const page = fs.readFileSync(path.join(root, 'play.html'), 'utf8');
const manifest = JSON.parse(page.match(/const assets=(\{.*?\});<\/script>/)[1]);
const raw = path.resolve('toy/oshi/phone');
const clips = fs.readdirSync(raw).filter((name) => name.endsWith('.mp3')).sort();
const files = new Map();

async function check() {
  assert.deepEqual(
    Object.keys(manifest).filter((k) => k.startsWith('phone/')).sort(),
    clips.map((f) => `phone/${f.slice(0, -4)}`),
  );
  global.assets = manifest;
  let calls = 0;
  global.fetch = async (url) => {
    calls++;
    assert.match(url, /^\.\/assets\/phone\/[\w-]+\.[a-f0-9]{20}\.(bin|mp3)$/);
    if (!files.has(url)) {
      const bytes = fs.readFileSync(path.join(root, url));
      assert.equal(createHash('sha256').update(bytes).digest('hex').slice(0, 20), url.split('.').at(-2));
      files.set(url, bytes);
    }
    return new Response(files.get(url));
  };
  let sourceSize = 0;
  await sequential(clips, async (file) => {
    const key = `phone/${file.slice(0, -4)}`;
    const source = fs.readFileSync(path.join(raw, file));
    sourceSize += source.length;
    assert.deepEqual(Buffer.from(await binaryAsset(key)), source, key);
    const count = calls;
    global.assets = { [key]: source.toString('base64') };
    assert.deepEqual(Buffer.from(await binaryAsset(key)), source, `offline ${key}`);
    assert.equal(calls, count);
    global.assets = manifest;
  });
  const lengths = Array.from(files.values(), (b) => b.length);
  assert.equal(lengths.reduce((a, b) => a + b, 0), sourceSize);
  assert(files.size < clips.length / 2);
  assert.deepEqual(
    fs.readdirSync(path.join(root, 'assets/phone')).sort(),
    Array.from(files.keys(), (url) => path.basename(url)).sort(),
  );
  global.fetch = async () => new Response(new Uint8Array(5));
  await assert.rejects(binaryAsset('phone/sui-bike'), /语音数据不完整/);
  global.fetch = async () => new Response(null, { status: 503 });
  await assert.rejects(binaryAsset('phone/sui-bike'), /HTTP 503/);
  console.log({ clips: clips.length, files: files.size, sourceSize, largest: Math.max(...lengths) });
}
check().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
