import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, truncateSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
// Node ESM requires explicit extensions for relative imports.
// eslint-disable-next-line import/extensions
import { checkEsaExport, prepareEsaExport } from '../lib/esa-assets.mjs';

const MiB = 1024 * 1024;
function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'esa-test-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test('rebuild the exact original image and model URLs, including duplicated CSS and script assets', t => {
  const root = fixture(t);
  const game = join(root, 'games/fanmine');
  mkdirSync(game, { recursive: true });
  const file = join(game, 'play.html');
  const png = `data:image/png;base64,${Buffer.alloc(6 * MiB, 251).toString('base64')}`;
  const glb = `data:model/gltf-binary;base64,${Buffer.alloc(4 * MiB, 255).toString('base64')}`;
  const html = `<style>body{background:url('${png}')}</style><script type="text/plain">${png}</script>
<script>const models=["${glb}"]; const check = s => s.startsWith("data:image/jpeg;base64,/9j/")</script>`;
  writeFileSync(file, html);
  prepareEsaExport(root);
  const output = readFileSync(file, 'utf8');
  assert.equal(readdirSync(join(game, 'esa-assets')).length, 2);
  assert.ok(output.length < 1024);
  const restored = output.replace(/\.\/esa-assets\/[a-f0-9]+\.(png|glb)/g, (url, ext) => {
    const type = ext === 'png' ? 'image/png' : 'model/gltf-binary';
    return `data:${type};base64,${readFileSync(join(game, url), 'base64')}`;
  });
  assert.ok(restored === html);
  prepareEsaExport(root);
  assert.equal(readFileSync(file, 'utf8'), output);
});

test('atlas slices restore all original suirun sheets in order across bounded bundles', t => {
  const root = fixture(t);
  const game = join(root, 'games/suirun');
  mkdirSync(game, { recursive: true });
  const file = join(game, 'play.html');
  const source = Array.from({ length: 8 }, (_, i) => Buffer.alloc(2 * MiB + i, i));
  const tags = source.map((b, i) => `<script type="text/plain" id="art-${i}">data:image/webp;base64,${b.toString('base64')}</script>`);
  const script = 'window.demo = true;';
  writeFileSync(file, `${tags.join('\n')}<script>${script}</script>`);
  prepareEsaExport(root);
  const output = readFileSync(file, 'utf8');
  assert.ok(output.includes(script));
  assert.ok(!output.includes('data:image/webp'));
  const packs = JSON.parse(output.match(/\}\)\((\[.*\])\)\.then/)[1]);
  assert.equal(packs.length, 4);
  let index = 0;
  for (const [name, sheets] of packs) {
    const blob = readFileSync(join(game, name));
    assert.ok(blob.length <= 5 * MiB);
    let start = 0;
    for (const [id, length] of sheets) {
      assert.equal(id, `art-${index}`);
      assert.ok(source[index++].equals(blob.subarray(start, start + length)));
      start += length;
    }
    assert.equal(start, blob.length);
  }
  assert.equal(index, source.length);
});

test('report every oversized path, even outside games, without touching public', t => {
  const root = fixture(t);
  assert.throws(() => prepareEsaExport(join(root, 'public')), /public/);
  mkdirSync(join(root, '_next'));
  const files = [join(root, 'movie.mp4'), join(root, '_next/bundle.js')];
  for (const file of files) {
    writeFileSync(file, '');
    truncateSync(file, 25 * MiB);
  }
  checkEsaExport(root);
  for (const file of files) truncateSync(file, 25 * MiB + 1);
  assert.throws(() => prepareEsaExport(root), e => e.message.includes('movie.mp4') && e.message.includes('bundle.js'));
});

test('count all final assets, not directories, up to and including 2000 files', t => {
  const root = fixture(t);
  mkdirSync(join(root, 'empty'));
  for (let n = 0; n < 2000; n++) writeFileSync(join(root, String(n)), '');
  checkEsaExport(root);
  writeFileSync(join(root, 'empty/last'), '');
  assert.throws(() => checkEsaExport(root), /2001 files/);
});
