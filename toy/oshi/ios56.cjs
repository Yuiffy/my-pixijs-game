// Run a single phone profile at a time. This is desktop WebKit / Chrome
// with touch emulation, not a substitute for an iPhone crash log.
const path = require('node:path');
const fs = require('node:fs');
const http = require('node:http');
const assert = require('node:assert/strict');
const { createRequire } = require('node:module');

const engines = path.resolve('tmp/oshi/v56/engines');
if (!process.env.PLAYWRIGHT_BROWSERS_PATH && fs.existsSync(engines)) process.env.PLAYWRIGHT_BROWSERS_PATH = engines;
const dep = createRequire(path.resolve('tmp/oshi/package.json'));
const { chromium, webkit, devices } = dep('playwright-core');
const sharp = dep('sharp');
const { quiet } = require('./verify.cjs');
const serial = require('./serial.cjs');
const sightseeing = require('./sightseeing57.cjs');
const checkControls = require('./touch57.cjs');
const { roster, techNodes } = require('./sim.cjs');

const profile = process.argv[2] || 'webkit';
assert(
  ['webkit', 'recovery', 'iphone', 'ipad', 'route', 'crowd', 'water', 'sail', 'controls', 'streets', 'wardrobe'].includes(profile),
  'Expected webkit, recovery, iphone, ipad, route, crowd, water, sail, controls, streets, or wardrobe',
);
const wk = ['webkit', 'recovery', 'sail', 'streets', 'wardrobe'].includes(profile);
const byBoat = profile === 'water' || profile === 'sail';
const base = path.resolve(process.argv.includes('--preview') ? 'output/oshi/preview/games/oshi' : 'public/games/oshi');
const folder = process.env.OSHI_CAPTURE || (profile === 'wardrobe' ? 'v59' : profile === 'streets' ? 'v58' : byBoat || profile === 'controls' ? 'v57' : 'v56');
assert(/^[a-zA-Z0-9_-]+$/.test(folder));
const out = path.resolve('output/oshi', folder, 'ios');
fs.mkdirSync(out, { recursive: true });
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://localhost').pathname;
  if (u === '/favicon.ico') {
    res.writeHead(204);
    res.end();
    return;
  }
  if (u === '/game/oshi') {
    res.writeHead(200, { 'Content-Type': 'text/html;charset=utf-8' });
    res.end(
      '<meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;overflow:hidden;width:100%;height:100%}</style><iframe src="/games/oshi/play.html" style="position:fixed;inset:0;width:100%;height:100%;border:0" allowfullscreen></iframe>',
    );
    return;
  }
  const file = path.resolve(base, `.${decodeURIComponent(u.replace(/^\/games\/oshi\//, '/'))}`);
  if (!file.startsWith(base + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404);
    res.end();
    return;
  }
  const mime = {
    '.css': 'text/css',
    '.js': 'text/javascript',
    '.html': 'text/html; charset=utf-8',
    '.glb': 'model/gltf-binary',
    '.mp3': 'audio/mpeg',
    '.bin': 'application/octet-stream',
    '.jpg': 'image/jpeg',
    '.webp': 'image/webp',
  };
  res.writeHead(200, {
    'Content-Length': fs.statSync(file).size,
    'Content-Type': mime[path.extname(file)] || 'application/octet-stream',
    'Cache-Control': u.endsWith('html') ? 'no-store' : 'public,max-age=31536000,immutable',
  });
  if (req.method === 'HEAD') res.end();
  else fs.createReadStream(file).pipe(res);
});

// Sample logical allocations at the WebGL boundary (not resident memory).
// Count canvas backing stores once, including ones that may later be freed.
function instrument({ test, apartment }) {
  if (!window.location.pathname.endsWith('play.html')) return;
  Object.defineProperty(Element.prototype, 'requestPointerLock', { value: undefined, configurable: true });
  Object.defineProperty(window, 'AudioContext', {
    value: function Denied() {
      throw new Error('Audio unavailable');
    },
  });
  HTMLMediaElement.prototype.play = () => Promise.resolve();
  if (test === 'ipad') {
    Object.defineProperty(navigator, 'platform', { value: 'MacIntel' });
    Object.defineProperty(navigator, 'maxTouchPoints', { value: 5 });
  }
  if (apartment) localStorage.setItem('oshi.wuxing.1', JSON.stringify(apartment));
  if ((test === 'webkit' || test === 'sail') && !localStorage.getItem('oshi.wuxing.1')) {
    localStorage.setItem(
      'oshi.wuxing.1',
      JSON.stringify({
        version: 2,
        bank: 104,
        runs: 4,
        blades: 2,
        kits: 2,
        scans: 2,
        autoPack: true,
        quality: 2,
        owned: ['sui'],
        worker: 'sui',
        jobs: { sui: '采矿' },
        support: 'sui',
        wins: 1,
      }),
    );
  }
  window.addEventListener(
    'click',
    (ev) => {
      if (!['accept', 'launch'].includes(ev.target.id)) return;
      const { random } = Math;
      Math.random = () => {
        Math.random = random;
        return (window.newSeed || 6) / 4294967296;
      };
    },
    true,
  );
  const mib = (v) => Math.round((v / 1048576) * 10) / 10;

  let maxDim = 0;
  let canvas = 0;
  let gpu = 0;
  let peak = 0;
  let drops = 0;
  let pending = 0;
  let concurrency = 0;
  const stores = new WeakSet();
  const context = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function sampleCanvas(type, ...params) {
    if (type === '2d' && !stores.has(this)) {
      stores.add(this);
      maxDim = Math.max(maxDim, this.width, this.height);
      canvas += this.width * this.height * 4;
    }
    return context.call(this, type, ...params);
  };
  let sizes = new WeakMap();
  const ctx = WebGL2RenderingContext.prototype;
  const call = (name, before) => {
    const f = ctx[name];
    ctx[name] = function sampleGL(...a) {
      before(...a);
      return f.apply(this, a);
    };
  };
  const textures = {};
  const buffers = {};
  let unit = 0;
  let renderbuffer = null;
  function add(obj, n) {
    if (!obj || !Number.isFinite(n)) return;
    const diff = n - (sizes.get(obj) || 0);
    gpu += diff;
    peak = Math.max(peak, gpu);
    sizes.set(obj, n);
  }
  const size = (f) => ({ 0x881a: 8, 0x8814: 16, 0x8051: 3, 0x8229: 1, 0x822b: 2, 0x81a5: 2, 0x8d62: 2 })[f] || 4;
  call('activeTexture', (i) => {
    unit = i;
  });
  call('bindTexture', (kind, t) => {
    textures[`${unit}:${kind}`] = t;
  });
  call('texStorage2D', (kind, l, f, w, h) => {
    maxDim = Math.max(maxDim, w, h);
    add(textures[`${unit}:${kind}`], size(f) * w * h * (l > 1 ? 4 / 3 : 1));
  });
  call('deleteTexture', (t) => add(t, 0));
  call('bindBuffer', (where, b) => {
    buffers[where] = b;
  });
  call('bufferData', (where, b) => add(buffers[where], typeof b === 'number' ? b : b?.byteLength));
  call('deleteBuffer', (b) => add(b, 0));
  call('bindRenderbuffer', (_, t) => {
    renderbuffer = t;
  });
  call('renderbufferStorage', (_, f, w, h) => add(renderbuffer, w * h * size(f)));
  call('renderbufferStorageMultisample', (_, samples, f, w, h) => add(renderbuffer, w * h * size(f) * Math.max(1, samples)));
  call('deleteRenderbuffer', (b) => add(b, 0));

  document.addEventListener(
    'webglcontextlost',
    () => {
      drops++;
      sizes = new WeakMap();
      gpu = 0;
    },
    true,
  );
  const originalFetch = window.fetch;
  window.fetch = async (...args) => {
    if (!String(args[0]).includes('/models/')) return originalFetch(...args);
    pending++;
    concurrency = Math.max(concurrency, pending);
    try {
      return await originalFetch(...args);
    } finally {
      pending--;
    }
  };
  window.metrics = () => {
    const cv = document.querySelector('canvas');
    const models = performance
      .getEntriesByType('resource')
      .filter((e) => e.name.includes('/models/') && e.name.endsWith('.glb'));
    return {
      width: cv.width,
      height: cv.height,
      models: models.length,
      full: models.filter((e) => !e.name.includes('-lite.')).length,
      concurrency,
      canvas: mib(canvas),
      gpu: mib(gpu),
      peak: mib(peak),
      maxDim,
      drops,
    };
  };
}

// Build a full resident save using the same data as the logic suite.
function fullHouse() {
  assert.equal(roster.length, 31);
  return {
    version: 2,
    bank: 51200,
    alloy: 120,
    owned: roster,
    dates: roster,
    jobs: Object.fromEntries(roster.map((r) => [r, '休息'])),
    support: 'sui',
    room: 2,
    mopeds: 4,
    van: true,
    quality: 2,
    homeTech: Object.fromEntries(techNodes.map((n) => [n.id, n.tier])),
    wins: 9,
    runs: 40,
    kits: 8,
    scans: 6,
    blades: 3,
    autoPack: true,
    jumpMode: 2,
  };
}

async function run() {
  await new Promise((r) => {
    server.listen(0, '127.0.0.1', r);
  });
  const origin = `http://127.0.0.1:${server.address().port}`;
  assert((await fetch(`${origin}/games/oshi/play.html`, { method: 'HEAD' })).ok);
  const args = ['--mute-audio', '--disable-speech-api'];
  if (process.env.OSHI_SOFTWARE === '1') args.push('--use-angle=swiftshader', '--enable-unsafe-swiftshader');
  const browser = await (wk ? webkit : chromium).launch(
    wk ? { headless: true } : { headless: true, channel: 'chrome', args },
  );
  try {
    const device = { ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 3 };
    if (profile === 'ipad') {
      Object.assign(device, {
        userAgent:
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15',
        viewport: { width: 1024, height: 768 },
      });
    }
    device.screen = device.viewport;
    const page = await browser.newPage(device);
    await quiet(page);
    await page.addInitScript(instrument, { test: profile, apartment: profile === 'crowd' ? fullHouse() : null });
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('crash', () => errors.push('crash'));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    let frame;
    const open = async () => {
      await page.goto(`${origin}/game/oshi`, { waitUntil: 'domcontentloaded' });
      frame = await (await page.waitForSelector('iframe')).contentFrame();
      await frame.waitForSelector('#launch', { timeout: 35000 });
    };
    await open();
    const get = () => frame.evaluate(() => JSON.parse(window.render_game_to_text()));
    const disk = () => frame.evaluate(() => JSON.parse(localStorage.getItem('oshi.wuxing.1')));
    const stock = (s) => [s.runs, s.kits, s.blades, s.scans, s.bank];
    const touch = async (k) => {
      await frame.locator(`[data-touch="${k}"]`).tap();
    };
    const tap = async (k) => {
      await frame.locator(`#${k}`).tap();
    };
    const wait = (mode) => frame.waitForFunction(
        (m) => {
          const s = JSON.parse(window.render_game_to_text());
          return s.ready && !s.loading && s.mode === m;
        },
        mode,
        { timeout: 20000 },
      );

    const report = async (name) => {
      await frame.locator('#passage.leaving').waitFor({ state: 'hidden' });
      const state = await get();
      const m = await frame.evaluate(() => window.metrics());
      console.log(profile, name, state.mode, state.seed, JSON.stringify(m));
      assert(state.ready && !state.loading && state.touch && state.graphics === 'compact');
      assert(m.width > 0 && m.height > 0 && m.width * m.height <= 440000 && Math.max(m.width, m.height) <= 960);
      assert(m.models && m.full === 0 && m.concurrency === 1);
      assert(m.maxDim <= 1152 && m.canvas < 112 && m.peak > 0 && m.peak < 185);
      const png = await page.screenshot({ path: path.join(out, `${profile}-${name}.png`), scale: 'css' });
      const stats = await sharp(png).stats();
      assert(stats.channels[0].stdev > 6 && stats.channels[1].mean > 10);
      return m;
    };
    await wait('title');
    const title = await report('title');
    if (profile === 'streets') {
      const original = await frame.evaluate(() => localStorage.getItem('oshi.wuxing.1'));
      await tap('roam');
      await wait('raid');
      const stops = [
        ['金鱼巷', 'fish', 34, -98],
        ['风情港内街', 'port', -57, 27.7],
        ['青云路', 'morning', -112.9, 6],
        ['罗池路东一巷', 'lane', 120.3, 31.25],
        ['联华印刷厂旧址', 'print', 120.4, -19.74],
        ['青云菜市', 'market', -114, 43],
      ];
      await serial(stops, async ([name, tag, x, z]) => {
        await touch('KeyM');
        await wait('map');
        await frame.locator(`button[data-hop][title*="${name}"]`).tap();
        await wait('raid');
        const state = await get();
        assert(state.roaming && !state.focus);
        assert(Math.hypot(state.player.x - x, state.player.z - z) < 0.2, name);
        // Location changes before the next translated camera reaches the
        // framebuffer. A WebKit screenshot taken immediately can be stale.
        await frame.evaluate(() => window.advanceTime(400));
        await frame.evaluate(() => new Promise((resolve) => {
          requestAnimationFrame(() => requestAnimationFrame(resolve));
        }));
        await report(tag);
      });
      const maps = await frame.evaluate(() => performance.getEntriesByType('resource')
        .map((e) => e.name.split('/').pop().split('.')[0])
        .filter((n) => /^((courts|artisan|riverpaint|neighbours)58|surface59)/.test(n)));
      assert.deepEqual([...new Set(maps)].sort(), ['artisan58-lite', 'courts58-lite', 'neighbours58-lite', 'riverpaint58-lite', 'surface59-lite']);
      assert.equal(await frame.evaluate(() => localStorage.getItem('oshi.wuxing.1')), original);
      assert.deepEqual(errors, []);
      return;
    }
    if (byBoat) {
      await sightseeing({ page, frame, get, touch, tap, wait, report, wk });
      assert.deepEqual(errors, []);
      return;
    }
    if (profile === 'crowd') {
      await tap('base');
      await wait('house');
      await frame.waitForFunction(() => JSON.parse(window.render_game_to_text()).house?.staff.length === 31);
      await report('residents');
      await touch('Escape');
      await wait('base');
      await frame.locator('[data-tab="1"]').tap();
      await frame.locator('[data-meet="sui"]').tap();
      await wait('house');
      const input = await page.context().newCDPSession(page);
      const box = await frame.locator('[data-touch="KeyF"]').boundingBox();
      await input.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [{ id: 1, x: box.x + box.width * 0.5, y: box.y + box.height * 0.5 }],
      });
      await frame.waitForFunction(() => JSON.parse(window.render_game_to_text()).house?.holding, null, { timeout: 3500 });
      await input.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await touch('KeyJ');
      await frame.waitForFunction(() => JSON.parse(window.render_game_to_text()).house?.player.jumping, null, {
        timeout: 3200,
      });
      assert.equal((await get()).house.holding, true);
      await report('carry');
      await touch('Escape');
      await wait('base');
    }
    const look = (s) => [s.guise, s.body, s.shirt, s.suit, s.jacket, s.gear];
    if (profile === 'wardrobe') {
      const equip = (group, i) => frame.locator(`[data-${group}="${i}"]`).tap();
      if (process.argv.includes('--repeat')) {
        // The title camera orbits and uploads new street textures. Compare
        // the same fixed dorm view after closing each round of previews.
        await tap('base');
        await wait('house');
        await touch('Escape');
        await wait('base');
        await frame.locator('[data-tab="2"]').tap();
        const original = await get();
        const originalDisk = await disk();
        const rounds = [];
        await serial([0, 1, 2], async () => {
          await tap('outfitter');
          await serial(Array.from({ length: 12 }, (_, i) => i), async (i) => {
            await frame.evaluate((key) => {
              const select = (name, choice) => document.querySelector(`[data-${name}="${choice}"]`).click();
              select('body', Math.floor(key / 6));
              select('shirt', Math.floor(key / 3) % 2);
              select('suit', key % 3);
              select('look', (key + 1) % 3);
            }, i);
          });
          await equip('fit', 'back');
          await wait('base');
          assert.deepEqual(look((await get()).save), look(original.save));
          assert.deepEqual(await disk(), originalDisk);
          rounds.push(await frame.evaluate(() => window.metrics()));
        });
        console.log('wardrobe reuse', rounds.map((m) => m.gpu));
        assert(rounds.every((m) => m.drops === 0 && m.peak < 185));
        assert(rounds[2].gpu < rounds[0].gpu + 0.5, JSON.stringify(rounds));
        await tap('title');
        await wait('title');
      }
      await tap('outfitter');
      await equip('body', 1);
      await equip('look', 1);
      await equip('shirt', 1);
      await equip('suit', 1);
      assert.equal((await get()).fitting.wardrobe, false);
      await report('wide');
      await equip('fit', 'walk');
      const moving = (await get()).fitting;
      assert.equal(moving.view, 'walk');
      await page.setViewportSize({ width: 390, height: 844 });
      await equip('suit', 2);
      await equip('coat', 3);
      const comparison = (await get()).fitting;
      assert.equal(comparison.view, 'walk');
      assert.equal(comparison.yaw, moving.yaw);
      assert(comparison.stride > moving.stride);
      await report('portrait');
      await equip('fit', 'apply');
      await wait('title');
      const saved = await get();
      assert.deepEqual(look(saved.save), [1, 1, 1, 2, 3, 0]);
      assert.deepEqual(look(await disk()), look(saved.save));
      await tap('outfitter');
      await equip('body', 0);
      await equip('fit', 'back');
      assert.deepEqual(look((await get()).save), look(saved.save));
      await page.setViewportSize({ width: 844, height: 390 });
    }
    const before = stock((await get()).save);
    const oldDisk = await disk();
    if (profile === 'recovery') {
      assert.equal((await get()).recoveryGraphics, false);
      await frame.evaluate(() => {
        const real = window.fetch;
        window.fetch = (url, ...rest) => (String(url).endsWith('.glb') ? new Promise(() => {}) : real(url, ...rest));
      });
      await tap('launch');
      await frame.waitForFunction(() => sessionStorage.getItem('oshi.mobile.deploy'));
      assert.deepEqual(stock((await get()).save), before);

      await open();
      await wait('title');
      const recovered = await report('recovered');
      assert((await get()).recoveryGraphics && recovered.width <= 768 && recovered.canvas < title.canvas);
      assert.deepEqual(stock((await get()).save), before);
    }
    if (profile === 'webkit') {
      const failed = async () => {
        await wait('title');
        await frame.waitForSelector('#wardrobe:not([hidden])');
        assert.match(await frame.innerText('#wardrobe'), /未消耗补给/);
        assert.deepEqual(stock((await get()).save), before);
        assert.deepEqual(await disk(), oldDisk);
      };
      await frame.evaluate(() => {
        const f = window.fetch;
        window.fetch = (url, opts) => {
          if (String(url).endsWith('.glb')) {
            window.fetch = f;
            return Promise.resolve(new Response('', { status: 503 }));
          }
          return f(url, opts);
        };
      });
      await tap('launch');
      await failed();
      await report('failLoad');
      await frame.evaluate(() => {
        const gl = document.querySelector('canvas').getContext('webgl2');
        const real = gl.getError.bind(gl);
        gl.getError = () => {
          gl.getError = () => {
            gl.getError = real;
            return gl.OUT_OF_MEMORY;
          };
          return gl.INVALID_VALUE;
        };
      });
      await tap('launch');
      await failed();
      await report('failUpload');
      await frame.evaluate(() => {
        window.hideIt = true;
        Object.defineProperty(document, 'hidden', {
          get() {
            return window.hideIt;
          },
          configurable: true,
        });
      });
      await tap('launch');
      await wait('pause');
      assert.deepEqual(stock((await get()).save), before);
      await frame.evaluate(() => {
        delete document.hidden;
      });
      assert.equal(await frame.innerText('#retire'), '取消出击');
      await tap('retire');
      await wait('title');
      assert.deepEqual(stock((await get()).save), before);
      assert.deepEqual(await disk(), oldDisk);
    }
    await tap('launch');
    await wait('raid');
    const first = await report('entry');
    const runBefore = stock((await get()).save);
    assert.equal(runBefore[0], before[0] + 1);
    assert.deepEqual(stock(await disk()), runBefore);
    assert.equal((await disk()).quality, 2);
    assert.equal(first.drops, 0);
    if (profile === 'crowd') assert.equal((await get()).decoded, 33);
    assert.doesNotMatch(await frame.innerText('#marks'), /H · /);
    if (profile === 'wardrobe') {
      const saved = await get();
      assert.deepEqual(look(saved.save), [1, 1, 1, 2, 3, 0]);
      await touch('Escape');
      await wait('pause');
      await report('pause');
      assert.equal(await frame.locator('#outfitter, #fitStage').count(), 0);
      assert.doesNotMatch(await frame.innerText('#overlay'), /换装/);
      assert.equal(await frame.locator('#frameLimit').inputValue(), '60');
      assert.deepEqual(look(await disk()), look(saved.save));
      await tap('resume');
      await wait('raid');
      const stick = frame.locator('[data-touch="move"]');
      const bounds = await stick.boundingBox();
      await stick.tap({ position: { x: bounds.width / 2, y: 8 } });
      await touch('KeyJ');
      await frame.waitForFunction(() => JSON.parse(window.render_game_to_text()).player.jumping);
      await report('jump');
      assert.deepEqual(stock(await disk()), runBefore);
      await open();
      await wait('title');
      assert.deepEqual(look((await get()).save), look(saved.save));
      await report('reload');
      assert.deepEqual(errors, []);
      return;
    }
    if (profile === 'controls') {
      await checkControls({ page, frame, get, touch, tap, wait, report });
      assert.deepEqual(stock(await disk()), runBefore);
      assert.deepEqual(errors, []);
      return;
    }
    if (profile === 'iphone') {
      const ext = await frame.evaluate(() => {
        const gl = document.querySelector('canvas').getContext('webgl2');
        window.ext = gl.getExtension('WEBGL_lose_context');
        if (!window.ext) return false;
        window.ext.loseContext();
        return true;
      });
      assert(ext, 'no WEBGL_lose_context');
      await wait('pause');
      await frame.waitForSelector('#graphicsLost');
      await frame.evaluate(() => window.ext.restoreContext());
      await frame.waitForSelector('#graphicsLost', { state: 'hidden' });
      await tap('resume');
      await wait('raid');
      assert.deepEqual(stock((await get()).save), runBefore);
      await page.waitForTimeout(530);
      await report('restored');
      await page.setViewportSize({ width: 390, height: 844 });
      await page.waitForTimeout(280);
      await report('portrait');
      await page.setViewportSize({ width: 844, height: 390 });
      await page.waitForTimeout(250);
      const c = await page.context().newCDPSession(page);
      const box = await frame.locator('[data-touch="move"]').boundingBox();
      const stick = { id: 1, x: box.x + box.width / 2, y: box.y + box.height / 2 };
      const size = page.viewportSize();
      const turn = { id: 2, x: size.width * 0.59, y: size.height * 0.44 };
      const send = (type, ...touchPoints) => c.send('Input.dispatchTouchEvent', { type, touchPoints });
      const held = { ...stick, y: stick.y - 49 };
      const init = await get();
      await send('touchStart', stick);
      await send('touchMove', held);
      await send('touchStart', held, turn);
      await send('touchMove', held, { ...turn, x: turn.x + 53, y: turn.y + 12 });
      await page.waitForTimeout(450);
      const mid = await get();
      await report('multi');
      await send('touchCancel');
      await page.waitForTimeout(240);
      const end = await get();
      await page.waitForTimeout(240);
      const done = await get();

      assert(Math.abs(mid.yaw - init.yaw) > 0.15 && Math.abs(mid.pitch - init.pitch) > 0.03);
      assert(Math.hypot(mid.player.x - init.player.x, mid.player.z - init.player.z) > 0.5);
      assert(Math.hypot(done.player.x - end.player.x, done.player.z - end.player.z) < 0.1);

      await touch('KeyJ');
      await frame.waitForFunction(() => JSON.parse(window.render_game_to_text()).player.jumping, null, { timeout: 3500 });
      await touch('KeyM');
      await wait('map');
      await report('atlas');
      await tap('resume');
      await wait('raid');
    }
    if (profile === 'recovery') {
      await frame.waitForFunction(() => !sessionStorage.getItem('oshi.mobile.deploy'), null, { timeout: 9000 });
      assert.deepEqual(stock(await disk()), runBefore);
    }
    let verifyPayout;
    if (profile === 'route') {
      const initial = await disk();
      const carried = await extract(page, frame, get, touch, report);
      verifyPayout = async (phase) => {
        const saved = await disk();
        const bankDelta = saved.bank - initial.bank - (saved.produced - initial.produced);
        assert.equal(saved.wins, initial.wins + 1);
        assert.equal(saved.history.length, initial.history.length + 1);
        assert.equal(saved.history[0].ore, carried);
        assert.equal(bankDelta, carried);
        console.log(phase, { carried, bankDelta, wins: saved.wins, history: saved.history.length });
      };
      await wait('result');
      await report('result');
      assert.equal(await frame.locator('#outfitter, #fitStage').count(), 0);
      const result = await frame.innerText('#overlay');
      assert.match(result, /点「管理」看库存/);
      assert.doesNotMatch(result, /按 B|Ctrl\+C/);
      await verifyPayout('result');
    } else {
      const retire = async () => {
        await touch('Escape');
        await wait('pause');
        await tap('retire');
        await tap('retire');
        await wait('result');
      };
      if (profile === 'webkit') {
        await serial([7, 2, 6, 2245, 2232, 6], async (seed, i) => {
          await retire();
          await frame.evaluate((id) => {
            window.newSeed = id;
          }, seed);
          await tap('launch');
          await wait('raid');
          assert.equal((await get()).seed, seed);
          assert.equal((await disk()).runs, before[0] + 2 + i);
        });
      }
      await retire();
    }
    const { runs } = await disk();
    await tap('base');
    await wait('house');
    await report('home');
    if (verifyPayout) await verifyPayout('home');
    await touch('Escape');
    await wait('base');
    await tap('launch');
    await wait('raid');
    await report('again');
    if (verifyPayout) await verifyPayout('again');
    assert.equal((await disk()).runs, runs + 1);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}

// Play a complete fresh route using the actual stick, prompts and navigation arrow.
async function extract(page, frame, get, touch, report) {
  const control = await page.context().newCDPSession(page);
  const joystick = await frame.locator('[data-touch="move"]').boundingBox();
  const steer = (action, r, dist = 0.38) => control.send('Input.dispatchTouchEvent', {
      type: action,
      touchPoints:
        action === 'touchEnd'
          ? []
          : [
              {
                id: 1,
                x: joystick.x + joystick.width * (0.5 + Math.sin(r) * dist),
                y: joystick.y + joystick.height * (0.5 - Math.cos(r) * dist),
              },
            ],
    });
  const walk = async (to, goal) => {
    await steer('touchStart', 0, 0);
    const follow = async (i) => {
      const [s, r] = await frame.evaluate(() => {
        const state = JSON.parse(window.render_game_to_text());
        const angle = document.querySelector('#center b')?.style.transform.match(/rotate\(([-.0-9]+)deg\)/)?.[1];
        return [state, (Number(angle) * Math.PI) / 180];
      });
      if (goal(s) || i >= 180) return;

      const z = to ? Math.atan2(to.x - s.player.x, s.player.z - to.z) - s.yaw : r;
      assert(s.mode === 'raid' && Number.isFinite(z), `missing direction: ${s.mode} ${r}`);
      await steer('touchMove', z, to ? 0.24 : 0.38);
      await page.waitForTimeout(87);
      await follow(i + 1);
    };
    await follow(0);
    await steer('touchEnd');
    await page.waitForTimeout(106);
    assert(goal(await get()), `target ${JSON.stringify(to)} ${(await get()).prompt}`);
  };
  const initial = await get();
  const dist = (q) => Math.hypot(initial.player.x - q.x, initial.player.z - q.z);
  const chest = initial.loot
    .filter((q) => q.kind === 1 && Math.abs(q.y - initial.player.y) < 1.6)
    .sort((a, b) => dist(a) - dist(b))[0];
  assert(chest && dist(chest) < 10);

  await walk(chest, (s) => s.prompt.includes('拾取'));
  await report('chest');
  await touch('KeyE');
  assert((await get()).player.med > initial.player.med);
  // A victory with an empty bag cannot detect duplicated ore payouts.
  const ore = initial.loot
    .filter((q) => q.kind === 0 && Math.abs(q.y - initial.player.y) < 1.6)
    .sort((a, b) => dist(a) - dist(b))[0];
  assert(ore && dist(ore) < 16);
  await walk(ore, (s) => s.prompt.includes('拾取 矿石'));
  await touch('KeyE');
  assert((await get()).player.bag > 0);
  await touch('KeyN');
  await page.waitForTimeout(260);
  assert((await get()).focus);
  await walk(null, (s) => s.prompt.includes('呼叫撤离'));
  await touch('KeyE');
  await page.waitForTimeout(320);
  assert.match((await get()).prompt, /守住撤离点/);
  await report('hold');
  const carried = (await get()).player.bag;
  if (process.env.OSHI_SOFTWARE === '1') await frame.evaluate(() => window.advanceTime(6300));
  return carried;
}
run()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => server.close());
