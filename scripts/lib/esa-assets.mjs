import { createHash } from 'node:crypto';
import { existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { basename, join, relative, resolve } from 'node:path';

// Node ESM requires explicit extensions for relative imports.
// eslint-disable-next-line import/extensions
import { splitEcho } from './echo-assets.mjs';
// eslint-disable-next-line import/extensions
import { checkEntry, writeAtomic } from './echo-output.cjs';

const MiB = 1024 * 1024;
// https://help.aliyun.com/zh/edge-security-acceleration/esa/user-guide/what-is-functions-and-pages/
const maxFiles = 2000;
const maxBytes = 25 * MiB;
const size = bytes => `${(bytes / MiB).toFixed(2)} MiB`;

// The existing game reads its sheets from text/plain script elements. Populate
// those same elements before boot, without adding a request per illustration.
async function loadSheets(packs) {
  // On failure the retry button replaces the span. Later responses may
  // update the detached span but can no longer overwrite the button.
  const status = document.querySelector('#esa-progress span');
  let done = 0;
  await Promise.all(packs.map(async ([url, sheets]) => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
    const blob = await response.blob();
    if (sheets.reduce((n, [, bytes]) => n + bytes, 0) !== blob.size) throw new Error(`Incomplete atlas: ${url}`);
    let start = 0;
    for (const [id, length] of sheets) {
      const image = blob.slice(start, start + length, 'image/webp');
      document.getElementById(id).textContent = URL.createObjectURL(image);
      start += length;
    }
    done++;
    status.textContent = `正在载入图集 · ${done} / ${packs.length}`;
  }));
}

function packSheets(html, emit) {
  const packs = [];
  let buffers = [];
  let sheets = [];
  let total = 0;
  function flush() {
    if (!total) return;
    packs.push([emit(Buffer.concat(buffers), 'bin'), sheets]);
    buffers = [];
    sheets = [];
    total = 0;
  }
  const sheet = /(<script type="text\/plain" id="(art-[\w-]+)">)data:image\/webp;base64,([A-Za-z0-9+/]+=*)<\/script>/g;
  const shell = html.replace(sheet, (_, tag, id, data) => {
    const bytes = Buffer.from(data, 'base64');
    if (bytes.toString('base64') !== data) throw new Error(`Invalid WebP data in ${id}`);
    if (total + bytes.length > 5 * MiB) flush();
    sheets.push([id, bytes.length]);
    buffers.push(bytes);
    total += bytes.length;
    return `${tag}</script>`;
  });
  flush();
  if (!packs.length) return html;
  // Only wrap this standalone format's single inline bootstrap. Keep the
  // original source literal (no eval) and expose a retry on network failure.
  const [head, script, extra] = shell.split('<script>');
  if (!script || extra !== undefined || !script.includes('</script>')) throw new Error('Unexpected suirun bootstrap');
  const end = script.indexOf('</script>');
  return `${head}<div id="esa-progress" role="status" style="position:fixed;inset:45% 0 auto;text-align:center;color:white"><span>正在载入图集…</span></div>
<script>(${loadSheets.toString()})(${JSON.stringify(packs)}).then(() => {
${script.slice(0, end)}
  document.getElementById('esa-progress').remove();
}).catch(error => {
  console.error(error);
  const message = document.getElementById('esa-progress');
  message.innerHTML = '<button style="width:auto;padding:0.75em 1.2em;aspect-ratio:auto;border-radius:12px;font-size:18px">图集载入失败，点击重试</button>';
  message.firstChild.onclick = () => location.reload();
});${script.slice(end)}`;
}

// Only the listed games read these large standalone literals as URLs. Leave
// application code, audio banks decoded using atob and small data: icons intact.
const formats = { 'image/webp': 'webp', 'image/png': 'png', 'image/jpeg': 'jpg', 'model/gltf-binary': 'glb' };
const embedded = /(["'>])data:(image\/(?:webp|png|jpeg)|model\/gltf-binary);base64,([A-Za-z0-9+/]+=*)(?=["'<])/g;
function splitUrls(html, emit) {
  return html.replace(embedded, (full, before, type, base64, index) => {
    const after = html[index + full.length];
    if (base64.length < 256 * 1024 || after !== (before === '>' ? '<' : before)) return full;
    const bytes = Buffer.from(base64, 'base64');
    if (bytes.toString('base64') !== base64) return full;
    return before + emit(bytes, formats[type]);
  });
}

function splitGame(dir, file, transform, html = readFileSync(file, 'utf8')) {
  const assets = new Set();
  const result = transform(html, (bytes, extension) => {
    const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 24);
    const name = `${hash}.${extension}`;
    if (!assets.has(name)) {
      const target = join(dir, 'esa-assets');
      mkdirSync(target, { recursive: true });
      writeFileSync(join(target, name), bytes);
      assets.add(name);
    }
    return `./esa-assets/${name}`;
  });
  if (!assets.size) return;
  writeFileSync(file, result);
  console.log(`[ESA] ${file}: ${size(Buffer.byteLength(html))} → ${size(Buffer.byteLength(result))} + ${assets.size} assets`);
}

const echoPart = /\.\/esa-assets\/([a-f0-9]{24}\.(?:bin|mp3|webp|png|jpg|css|js))(?=")/g;
const echoNames = html => new Set(Array.from(html.matchAll(echoPart), match => match[1]));
const digest = bytes => createHash('sha256').update(bytes).digest('hex').slice(0, 24);

function checkEchoWeb(dir, html) {
  const folder = join(dir, 'esa-assets');
  const modern = html.includes('id="echo-code"') || html.includes('data-echo-web=')
    || (existsSync(folder) && readdirSync(folder).some(name => /^[a-f0-9]{24}\.js$/.test(name)));
  if (!modern) return;
  const required = ['id="echo-skin"', 'id="echo-code"', 'const quickView=', 'const scans=', 'const speechBank=', 'const scoreBank='];
  if (!required.every(token => html.includes(token)) || !/<\/script>\s*<\/body>(?:\s*<\/html>)?\s*$/.test(html)) {
    throw new Error('Missing or incomplete Echo web entry');
  }
  const refs = echoNames(html);
  if (!refs.size) throw new Error('Missing Echo asset references');
  for (const name of refs) {
    const path = join(dir, 'esa-assets', name);
    if (!existsSync(path) || !name.startsWith(`${digest(readFileSync(path))}.`)) {
      throw new Error(`Missing or invalid Echo asset: ${name}`);
    }
  }
}

// Only replace the active entry after all referenced files are in place.
// On an in-place rebuild, retire only our previous content-addressed files.
export function echoPreview(dir, html) {
  const pending = new Map();
  const result = splitEcho(html, (bytes, extension) => {
    const name = `${digest(bytes)}.${extension}`;
    pending.set(name, bytes);
    return `./esa-assets/${name}`;
  });
  if (!result) throw new Error('Expected Echo v4 media');
  const file = join(dir, 'play.html');
  const old = checkEntry(file, 'web', html.includes('data-preview="rain"'), html);
  const previous = old.includes('id="echo-code"') ? echoNames(old) : new Set();
  const target = join(dir, 'esa-assets');
  mkdirSync(target, { recursive: true });
  if (lstatSync(target).isSymbolicLink()) throw new Error('Unexpected Echo asset directory link');
  for (const [name, bytes] of pending) {
    const path = join(target, name);
    if (!existsSync(path) || !readFileSync(path).equals(bytes)) writeAtomic(path, bytes);
  }
  checkEchoWeb(dir, result);
  if (old !== result) writeAtomic(file, result);
  for (const name of previous) {
    if (pending.has(name)) continue;
    const path = join(target, name);
    if (lstatSync(path, { throwIfNoEntry: false })?.isFile() && name.startsWith(`${digest(readFileSync(path))}.`)) unlinkSync(path);
  }
  console.log(`[Echo] ${file}: ${size(Buffer.byteLength(html))} → ${size(Buffer.byteLength(result))} + ${pending.size} assets`);
}

function* files(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* files(path);
    else if (entry.isFile()) yield path;
  }
}

export function checkEsaExport(out) {
  const errors = [];
  let largest = 0;
  let count = 0;
  let total = 0;
  for (const file of files(out)) {
    const { size: bytes } = statSync(file);
    count++;
    total += bytes;
    largest = Math.max(largest, bytes);
    if (bytes > maxBytes) errors.push(`${relative(out, file)} (${size(bytes)}, ${bytes} bytes) exceeds ${size(maxBytes)}`);
  }
  if (count > maxFiles) errors.push(`${count} files exceeds the ESA limit of ${maxFiles}`);
  if (errors.length) throw new Error(`[ESA] Export limits exceeded:\n${errors.join('\n')}`);
  console.log(`[ESA] ${count}/${maxFiles} files, largest ${size(largest)} / ${size(maxBytes)}, unpacked ${size(total)}`);
}

// Keep a margin below the limit without increasing the file count for
// smaller games. Never run against public/ or change a portable source page.
export function prepareEsaExport(out) {
  if (basename(resolve(out)) === 'public') throw new Error('Refusing to modify public/ source files');
  for (const game of ['suirun', 'fanmine', 'extra-seat-echo', 'extra-seat']) {
    const dir = join(out, 'games', game);
    const file = join(dir, 'play.html');
    const bytes = statSync(file, { throwIfNoEntry: false })?.size;
    if (game === 'extra-seat-echo') {
      if (!bytes && existsSync(join(dir, 'esa-assets'))) throw new Error('Missing or incomplete Echo web entry');
      if (!bytes) continue;
      const html = readFileSync(file, 'utf8');
      if (html.includes('data-preview="rain"')) throw new Error('Cannot deploy the Echo chapter preview');
      if (html.includes('<script data-echo="4">')) echoPreview(dir, html);
      else if (bytes >= 20 * MiB) splitGame(dir, file, splitUrls, html);
      else checkEchoWeb(dir, html);
    } else if (bytes >= 20 * MiB) {
      splitGame(dir, file, game === 'suirun' ? packSheets : splitUrls);
    }
  }
  checkEsaExport(out);
}
