import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
// eslint-disable-next-line import/extensions
import { makeFolder, localReader } from '../../toy/extra-seat/echo/folder.cjs';
// eslint-disable-next-line import/extensions
import { echoPreview, prepareEsaExport } from '../lib/esa-assets.mjs';
// eslint-disable-next-line import/extensions
import { checkEntry, sameFolder, writeAtomic } from '../lib/echo-output.cjs';

test('exporters protect unrelated files, folder players, previews and alias destinations', t => {
  const { dir, assets, file, read, out } = setup(t);
  const linked = join(out, 'same-dir');
  symlinkSync(dir, linked, 'junction');
  assert(sameFolder(join(dir, 'new'), join(linked, 'new')));
  assert(!sameFolder(dir, join(linked, 'another')));
  const preview = source().replace('<body>', '<body data-preview="rain">');
  for (const entry of ['<html>user data</html>', '<script data-echo-folder="4">test</script>', preview]) {
    writeFileSync(file, entry);
    assert.throws(() => echoPreview(dir, source()), /separate directory/);
    assert.throws(() => checkEntry(file, 'offline', false), /separate directory/);
    assert.equal(read(), entry);
    assert(!existsSync(assets));
  }
  const offline = source({ voice: 'download' });
  writeFileSync(file, offline);
  assert.equal(checkEntry(file, 'offline', false), offline);
  assert.throws(() => checkEntry(file, 'web', false), /separate directory/);
  assert.throws(() => echoPreview(dir, source()), /separate directory/);
  assert.throws(() => writeAtomic(file, 'incomplete', () => { throw new Error('abort'); }), /abort/);
  assert.equal(read(), offline);
  assert.deepEqual(readdirSync(dir), ['play.html']);
  prepareEsaExport(out);
  assert.match(read(), /data-echo-web="4"/);
  assert.throws(() => checkEntry(file, 'offline', false), /separate directory/);
  assert.throws(() => checkEntry(join(linked, 'play.html'), 'offline', false), /separate directory/);
});

test('the original pre-versioned Echo website can still be upgraded', t => {
  const { file, dir, read } = setup(t);
  const legacy = source().replace('<head>', '<head><title>添双筷子　·　又一年</title>')
    .replace(' data-echo="4"', '');
  writeFileSync(file, legacy);
  assert.equal(checkEntry(file, 'offline', false), legacy);
  echoPreview(dir, source());
  const page = read();
  assert.match(page, /data-echo-web="4"/);
  assert.equal(checkEntry(file, 'web', false), page);
  assert.throws(() => checkEntry(file, 'web', true), /separate directory/);
  echoPreview(dir, source({ voice: 'after update' }));
  assert.notEqual(read(), page);
});

function setup(t) {
  const out = mkdtempSync(join(tmpdir(), 'echo-web-'));
  t.after(() => rmSync(out, { recursive: true, force: true }));
  const dir = join(out, 'games', 'extra-seat-echo');
  mkdirSync(dir, { recursive: true });
  const file = join(dir, 'play.html');
  const assets = join(dir, 'esa-assets');
  const read = () => readFileSync(file, 'utf8');
  return { out, dir, file, assets, read };
}

const encode = text => Buffer.from(text).toString('base64');
const photo = text => `data:image/jpeg;base64,${encode(text)}`;
function source({ voice = 'initial', script = 'const test = true;\n', version = 4 } = {}) {
  const scans = {
    'wall.jpg': photo('surface'),
    'upper_diff_1k.jpg': photo('paint'),
    'other_diff_1k.jpg': photo('floor'),
    'upper_rough_1k.jpg': photo('rough'),
    'room.jpg': photo('surface'),
    'chapters/banquet.jpg': photo('in world'),
    'chapters/darkroom.jpg': photo('portrait'),
    'chapters/left.jpg': photo('left'),
    'chapters/right.jpg': photo('right'),
  };
  const lines = { landlord: encode(voice), dinner: encode('second'), extraCue: encode('unknown scene'), yrDad02: encode('holiday') };
  const tracks = { rain: encode('rain') };
  return `<head><style>body{color:navy}\n</style></head><body>
<img id="first-view" src="${photo('title')}"><img id="wedding" src="${photo('house')}"><img id="shoe" alt="mine" src="${photo('print')}">
<script data-echo="${version}">const scans=${JSON.stringify(scans)};const speechBank=${JSON.stringify(lines)};const scoreBank=${JSON.stringify(tracks)};${script}</script></body>`;
}

function readBank(str, title) {
  const start = str.indexOf(`const ${title}=`) + title.length + 7;
  return JSON.parse(str.slice(start, str.indexOf(';', start)));
}

test('web export preserves every clip, including future cues, and deduplicates surfaces', t => {
  const { out, dir, file, read } = setup(t);
  writeFileSync(file, source());
  prepareEsaExport(out);
  const page = read();
  assert.match(page, /id="first-view" src="\.\/esa-assets\//);
  assert.match(page, /id="wedding" data-photo="/);
  assert.match(page, /id="shoe" alt="mine" data-photo="/);
  assert(!page.includes('data:image'));
  const scans = readBank(page, 'scans');
  const speech = readBank(page, 'speechBank');
  const tracks = readBank(page, 'scoreBank');
  const recover = ([url, offset, length, size]) => {
    const bytes = readFileSync(join(dir, url));
    assert.equal(bytes.length, size);
    return bytes.subarray(offset, offset + length).toString();
  };
  assert.equal(scans['wall.jpg'], scans['room.jpg']);
  assert.equal(scans['upper_diff_1k.jpg'][0], scans['other_diff_1k.jpg'][0]);
  assert.notEqual(scans['upper_diff_1k.jpg'][0], scans['upper_rough_1k.jpg'][0]);
  assert.equal(recover(scans['other_diff_1k.jpg']), 'floor');
  assert.match(scans['upper_diff_1k.jpg'][4], /^[a-f0-9]{24}$/);
  assert.match(scans['chapters/banquet.jpg'], /\.jpg$/);
  assert.match(scans['chapters/darkroom.jpg'], /\.jpg$/);
  assert.equal(scans['chapters/left.jpg'][0], scans['chapters/right.jpg'][0]);
  assert.equal(recover(scans['chapters/right.jpg']), 'right');
  assert.equal(speech.landlord[0], speech.dinner[0]);
  assert.notEqual(speech.landlord[0], speech.yrDad02[0]);
  assert.equal(recover(speech.dinner), 'second');
  assert.equal(recover(speech.extraCue), 'unknown scene');
  assert.equal(recover(tracks.rain), 'rain');
  assert.match(tracks.rain[0], /\.mp3$/);
  prepareEsaExport(out);
  assert.equal(read(), page);
});

test('CRLF and LF yield identical names, and changing one voice updates only its group', t => {
  const { dir, assets, read } = setup(t);
  echoPreview(dir, source());
  const page = read();
  const files = readdirSync(assets);
  echoPreview(dir, source().replace(/\n/g, '\r\n'));
  assert.equal(read(), page);
  assert.deepEqual(readdirSync(assets), files);
  const other = join(assets, 'user-file.txt');
  writeFileSync(other, 'kept');
  echoPreview(dir, source({ voice: 'new clip' }));
  const changed = read();
  assert.notEqual(changed, page);
  assert.equal(files.filter(name => !existsSync(join(assets, name))).length, 1);
  assert.equal(readFileSync(other, 'utf8'), 'kept');
  assert.equal(readBank(page, 'speechBank').yrDad02[0], readBank(changed, 'speechBank').yrDad02[0]);
});

test('damaged banks leave a working entry and its previous files in place', t => {
  const { dir, read, assets } = setup(t);
  echoPreview(dir, source());
  const page = read();
  const files = readdirSync(assets);
  assert.throws(() => echoPreview(dir, source().replace(encode('initial'), 'invalid*')), /Invalid Echo asset/);
  assert.throws(() => echoPreview(dir, source({ voice: 'x'.repeat(768 * 1024 + 1) })), /Oversized Echo speech/);
  assert.throws(() => echoPreview(dir, source({ script: '' })), /Missing Echo runtime/);
  assert.throws(() => echoPreview(dir, source({ version: 2 })), /Expected Echo v4/);
  assert.equal(read(), page);
  assert.deepEqual(readdirSync(assets), files);
});

test('an incomplete standalone upload fails before deployment and can be repaired', t => {
  const { out, dir, read } = setup(t);
  echoPreview(dir, source());
  const track = join(dir, readBank(read(), 'scoreBank').rain[0]);
  writeFileSync(track, 'fake');
  assert.throws(() => prepareEsaExport(out), /Missing or invalid Echo asset/);
  echoPreview(dir, source());
  assert.equal(readFileSync(track, 'utf8'), 'rain');
  rmSync(track);
  assert.throws(() => prepareEsaExport(out), /Missing or invalid Echo asset/);
});

test('missing, truncated and preview web entries do not pass the site gate', t => {
  const { out, dir, file, read } = setup(t);
  echoPreview(dir, source());
  const page = read();
  rmSync(file);
  assert.throws(() => prepareEsaExport(out), /incomplete Echo web entry/);
  for (const n of [0, 12, page.indexOf('const quickView='), page.lastIndexOf('</script>')]) {
    writeFileSync(file, page.slice(0, n));
    assert.throws(() => prepareEsaExport(out), /incomplete Echo web entry/);
  }
  writeFileSync(file, page.replace('<body>', '<body data-preview="rain">'));
  assert.throws(() => prepareEsaExport(out), /Cannot deploy/);
  writeFileSync(file, page);
  prepareEsaExport(out);
});

test('previous portable players keep raw audio and old photo bindings', t => {
  const { out, file, read } = setup(t);
  const old = source({ version: 2 });
  writeFileSync(file, old);
  prepareEsaExport(out);
  assert.equal(read(), old);
});

test('double-click folder keeps site media byte offsets and refuses an occupied destination', t => {
  const { dir, file, out, read } = setup(t);
  const target = join(out, '双击 试玩');
  echoPreview(dir, source({ script: 'const content = typeof readEchoPart;' }));
  const original = read();
  const result = makeFolder(file, target);
  assert(result.entry < 80 * 1024);
  assert.throws(() => makeFolder(file, target), /new directory/);
  assert.throws(() => makeFolder(file, join(dir, 'nested')), /website directory/);
  assert.equal(original, read());
  const prefix = join(target, 'esa-assets');
  const catalog = readFileSync(join(prefix, 'catalog.js'), 'utf8');
  for (const key of ['speechBank', 'scoreBank', 'scans']) {
    const refs = readBank(original, key);
    const next = readBank(catalog, key);
    for (const [name, ref] of Object.entries(refs)) {
      if (Array.isArray(ref)) assert.deepEqual(next[name], ref);
    }
  }
  const packed = readdirSync(prefix).filter(name => /\.(mp3|bin)\.js$/.test(name));
  assert.equal(packed.length, result.deferred);
  assert(packed.length >= 5);
  for (const name of packed) {
    const script = readFileSync(join(prefix, name), 'utf8');
    const data = /onEchoPart\?\.\("([A-Za-z0-9+/=]+)"\)/.exec(script)[1];
    assert.deepEqual(Buffer.from(data, 'base64'), readFileSync(join(dir, 'esa-assets', name.slice(0, -3))));
  }
});

test('aborted script cannot feed the next request or leave a pending loader', async () => {
  const active = new Set();
  const reader = runInNewContext(`(${localReader.toString()})`, {
    document: {
      createElement: () => ({ remove() { active.delete(this); } }),
      head: { append: tag => active.add(tag) },
    },
    window: {
      atob: text => Buffer.from(text, 'base64').toString('binary'),
      Response: global.Response,
      DOMException: global.DOMException,
    },
  });
  const src = './esa-assets/00112233445566778899aabb.bin';
  const cancel = new AbortController();
  const old = reader(src, cancel.signal);
  const [first] = [...active];
  cancel.abort();
  await assert.rejects(old, { name: 'AbortError' });
  await assert.rejects(reader(src, cancel.signal), { name: 'AbortError' });
  await assert.rejects(reader('../unknown.bin'), /Unknown/);
  assert.equal(active.size, 0);
  const retry = reader(src);
  const [current] = [...active];
  first.onEchoPart?.(encode('stale'));
  const bytes = Buffer.from([0, 127, 128, 210, 255]);
  current.onEchoPart(bytes.toString('base64'));
  assert.deepEqual(Buffer.from(await (await retry).arrayBuffer()), bytes);
  const failures = ['onerror', 'onload'].map(event => {
    const bad = reader(src);
    const [tag] = [...active];
    tag[event]();
    assert.equal(active.size, 0);
    return assert.rejects(bad, /Unreadable/);
  });
  await Promise.all(failures);
});
