const fs = require('node:fs');
const { createHash } = require('node:crypto');
const { brotliCompressSync, constants, gzipSync, brotliDecompressSync, gunzipSync } = require('node:zlib');

const stamp = (data) => createHash('sha256').update(data).digest('hex').slice(0, 16);
const path = require('node:path');
const { buildSync, transformSync } = require('esbuild');
const { zipSync, unzipSync } = require('fflate');
const assert = require('node:assert/strict');
const toyFiles = require('./toy-files.cjs');

const root = path.resolve(__dirname, '../../output/summit');
const src = (file) => path.join(__dirname, file);
const read = (name) => fs.readFileSync(src(name), 'utf8');
const write = (key, value) => {
  const out = path.join(root, key);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, value);
};
const archive = (name, dir, files, extras = {}) => {
  const data = { ...extras };
  for (const item of files) {
    data[item] = new Uint8Array(fs.readFileSync(path.join(root, dir, item)));
  }
  const file = zipSync(data, { level: 6 });
  const verify = unzipSync(file);
  for (const item of Object.keys(data)) {
    assert.deepEqual(verify[item], data[item]);
  }
  write(`${name}.zip`, file);
  console.log(`${name}.zip: ${file.byteLength} bytes`);
};

const license = read('node_modules/three/LICENSE');
const qr = license.replace(/Copyright.*\n/, 'Copyright (c) 2009 Kazuhiko Arase\n');
const credits = [
  '山顶见！\n封面、图标由 Codex 内置 ImageGen 生成。\n环境声、猪鼻哨和结局音乐由 Sound 生成。',
  `Three.js\n${license}`,
  `QR Code Generator\n${qr}`,
  `fflate\n${read('node_modules/fflate/LICENSE')}`,
  'The word "QR Code" is a registered trademark of DENSO WAVE INCORPORATED.',
].join('\n\n');
const sounds = ['shore', 'wood', 'wind', 'beacon', 'oink'].map((name) => `${name}.mp3`);
const opus = sounds.map((name) => name.replace('.mp3', '.ogg'));
const bundledSounds = [...sounds, ...opus];
const audioURL = (s) => `./${s}?v=${stamp(fs.readFileSync(src(`assets/${s}`)))}`;
const tracks = sounds.map((name) => fs.readFileSync(src(`assets/${name}`), 'base64'));
function web(online, box) {
  const output = buildSync({
    entryPoints: [src('game.ts')],
    absWorkingDir: __dirname,
    platform: 'browser',
    bundle: true,
    write: false,
    target: 'es2020',
    minify: true,
    charset: 'utf8',
    define: {
      SUMMIT_ONLINE: String(online),
      SUMMIT_BOX: String(box),
      SUMMIT_TOY_SOCKET: JSON.stringify(box && online ? '__SUMMIT_WSS__' : ''),
      SUMMIT_OPUS: JSON.stringify(online && !box ? opus.map(audioURL) : []),
      SUMMIT_TRACKS: JSON.stringify(online && !box ? sounds.map(audioURL) : tracks),
    },
    legalComments: 'none',
  }).outputFiles[0].text;
  if (!online) {
    assert(!/new WebSocket|wss?:\/\/|\/ridge\b/.test(output), 'Room connection leaked into standalone build');
  }
  const css = transformSync(read('style.css'), { loader: 'css', minify: true, charset: 'utf8' }).code;
  const sdk = '<script id="bridge" async src="https://s1.hdslb.com/bfs/seed/toy/app/sdk/toy-sdk.js"></script>';
  let html = read('index.html')
    .replace('/*ICON*/', fs.readFileSync(src('assets/icon-64.png'), 'base64'))
    .replace('/*STYLE*/', () => css);
  if (box) {
    html = html
      .replace('</head>', `${sdk}</head>`)
      .replaceAll('打字', '短句')
      .replace(/<form id="typing"[\s\S]+?<\/form>/, '<form id="typing" hidden><input type="hidden" id="say"></form>');
    assert(!html.includes('type="text"') && Buffer.byteLength(html) < 1024 * 1024);
    if (online) {
      assert(output.split('__SUMMIT_WSS__').length === 2);
    }
  }
  const js = `/*!\n${credits}\n*/\n${output}`;
  if (online && !box) {
    html = html.replace('src="game.js"', `src="game.js?v=${stamp(js)}"`);
  }
  return { html, js };
}
function build() {
  for (const name of ['cover', 'poster', 'icon']) {
    write(`${name}.png`, fs.readFileSync(src(`assets/${name === 'icon' ? 'icon-512' : name}.png`)));
  }
  if (fs.existsSync(src('art.md'))) {
    write('art.md', read('art.md'));
  }
  const offline = web(false, false);
  const page = offline.html.replace(
    '<script src="game.js"></script>',
    () => `<script>${offline.js.replace(/<\/script/gi, '<\\/script')}</script>`,
  );
  write('play.html', page);
  const box = web(false, true);
  write('box/index.html', box.html);
  write('box/game.js', box.js);
  archive('box', 'box', [], toyFiles(box.html, box.js));
  const template = web(true, true);
  write(
    'online/toy.dat',
    zipSync({
      'index.html': new Uint8Array(Buffer.from(template.html)),
      'game.js': new Uint8Array(Buffer.from(template.js)),
    }),
  );
  const tool = buildSync({
    entryPoints: [src('pack-toy.cjs')],
    bundle: true,
    write: false,
    platform: 'node',
    target: 'node20',
    charset: 'utf8',
    format: 'cjs',
    banner: { js: `/*!\nfflate\n${read('node_modules/fflate/LICENSE')}\n*/` },
  }).outputFiles[0].text;
  write('online/pack-toy.cjs', tool);
  const online = web(true, false);
  // Ship checked precompressed variants with the game. Brotli's working
  // memory and CPU cost should stay on the build machine, off the room host.
  const textFiles = [];
  for (const [name, value] of [
    ['index.html', online.html],
    ['game.js', online.js],
    ['credits.txt', `${credits}\n\nws\n${read('node_modules/ws/LICENSE')}`],
  ]) {
    const data = Buffer.from(value);
    const gz = gzipSync(data, { level: 9 });
    const br = brotliCompressSync(data, {
      params: {
        [constants.BROTLI_PARAM_MODE]: constants.BROTLI_MODE_TEXT,
        [constants.BROTLI_PARAM_QUALITY]: 11,
        [constants.BROTLI_PARAM_SIZE_HINT]: data.length,
      },
    });
    assert.deepEqual(gunzipSync(gz), data);
    assert.deepEqual(brotliDecompressSync(br), data);
    for (const [ext, payload] of [
      ['', data],
      ['.gz', gz],
      ['.br', br],
    ]) {
      const file = `web/${name}${ext}`;
      write(`online/${file}`, payload);
      textFiles.push(file);
    }
  }
  for (const name of bundledSounds) {
    write(`online/web/${name}`, fs.readFileSync(src(`assets/${name}`)));
  }
  const code = buildSync({
    entryPoints: [src('server.ts')],
    bundle: true,
    platform: 'node',
    target: 'node20',
    charset: 'utf8',
    format: 'cjs',
    external: ['bufferutil', 'utf-8-validate'],
    write: false,
  }).outputFiles[0].text;
  write('online/server.cjs', code);
  write(
    'online/启动联机.cmd',
    [
      '@echo off',
      'setlocal',
      'pushd "%~dp0"',
      'if exist "runtime\\node.exe" (',
      '  "runtime\\node.exe" server.cjs --lan --open',
      '  goto endgame',
      ')',
      'where node >nul 2>nul',
      'if errorlevel 1 (',
      '  echo Install Node.js 20 or newer from https://nodejs.org/ and reopen this launcher.',
      ') else (',
      '  node server.cjs --lan --open',
      ')',
      ':endgame',
      'popd',
      'pause',
      '',
    ].join('\r\n'),
  );
  write(
    'online/Dockerfile',
    [
      'FROM node:22-alpine',
      'WORKDIR /srv/game',
      'COPY server.cjs ./',
      'COPY web/ web/',
      'RUN mkdir -p /srv/game/saves && chown node:node /srv/game/saves && chmod 0700 /srv/game/saves',
      'VOLUME ["/srv/game/saves"]',
      'ENV HOST=0.0.0.0',
      'ENV PORT=4179',
      'USER node',
      'EXPOSE 4179',
      'CMD ["node","server.cjs"]',
      '',
    ].join('\n'),
  );
  const files = [
    'server.cjs',
    'toy.dat',
    'pack-toy.cjs',
    '启动联机.cmd',
    ...textFiles,
    ...bundledSounds.map((name) => `web/${name}`),
    'Dockerfile',
  ];
  if (fs.existsSync(src('README.md'))) {
    write('README.md', read('README.md'));
    write('online/README.md', read('README.md'));
    files.push('README.md');
  }
  archive('online', 'online', files);
  if (process.argv.includes('--portable')) {
    assert(process.platform === 'win32' && process.arch === 'x64', 'Portable pack needs a Windows x64 Node.js build');
    const bin = process.execPath;
    const licensePath = path.join(path.dirname(bin), 'LICENSE');
    assert(fs.readFileSync(licensePath, 'utf8').includes('Copyright Node.js contributors.'));
    archive('windows-x64', 'online', files, {
      'runtime/node.exe': new Uint8Array(fs.readFileSync(bin)),
      'runtime/LICENSE': new Uint8Array(fs.readFileSync(licensePath)),
      'runtime/version.txt': new Uint8Array(Buffer.from(`Node.js ${process.version} x64\n`)),
    });
  }
  console.log(`play.html: ${Buffer.byteLength(page)} bytes`);
}
if (require.main === module) {
  build();
}
module.exports = { web, build, root };
