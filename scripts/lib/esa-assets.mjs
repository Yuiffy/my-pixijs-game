import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { basename, join, relative, resolve } from 'node:path';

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

function splitGame(dir, file, transform) {
  const html = readFileSync(file, 'utf8');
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
    if (statSync(file, { throwIfNoEntry: false })?.size >= 20 * MiB) {
      splitGame(dir, file, game === 'suirun' ? packSheets : splitUrls);
    }
  }
  checkEsaExport(out);
}
