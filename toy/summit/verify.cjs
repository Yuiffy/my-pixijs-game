/* eslint-disable no-await-in-loop -- browser input, navigation and snapshots run in order */
// Run with a disposable room server. No desktop pointer lock, audible output or speech.
const { once } = require('node:events');
const { randomBytes, createHash } = require('node:crypto');
const esbuild = require('esbuild');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
const { chromium, webkit } = require('playwright-core');
const sharp = require('sharp');
const jsQR = require('jsqr');
const checkTrails = require('./trail-checks.cjs');
const { unzipSync } = require('fflate');
const { root } = require('./build.cjs');
const { game } = require('./test.cjs');
const { start: startTrek } = require('./traverse.cjs');
const journey = require('./journey.cjs');
const { createParty, Peer } = require('./rooms.cjs');
const { proxy, serveClient, admission } = require('./test-toy.cjs');

const args = process.argv.slice(2);
const useKit = args.includes('kit');
const results = path.resolve(__dirname, '../../tmp/summit/screens');
const errors = [];
const shots = [];
const quiet = () => {
  let lock;
  window.locks = 0;
  window.lockMode = 'grant';
  Object.defineProperty(document, 'pointerLockElement', { configurable: true, get: () => lock || null });
  Element.prototype.requestPointerLock = async function simulate(options) {
    window.locks++;
    if (window.lockMode === 'denied') throw new DOMException('test', 'NotAllowedError');
    if (window.lockMode === 'unsupported' && options?.unadjustedMovement) throw new DOMException('test raw', 'NotSupportedError');
    if (window.lockMode === 'delayed') await new Promise((resolve) => {
        window.grantLock = resolve;
      });
    lock = this;
    document.dispatchEvent(new Event('pointerlockchange'));
  };
  document.exitPointerLock = () => {
    if (lock) {
      lock = null;
      document.dispatchEvent(new Event('pointerlockchange'));
    }
  };
  window.simulateLook = (dx, dy) => {
    const canvas = document.querySelector('#landscape');
    if (navigator.maxTouchPoints > 0 || document.body.classList.contains('touch')) {
      const x = window.innerWidth * 0.77;
      const y = window.innerHeight * 0.47;
      const drag = (event, a, b) => canvas.dispatchEvent(
          new PointerEvent(event, { pointerId: 174, pointerType: 'touch', clientX: a, clientY: b, bubbles: true }),
        );
      drag('pointerdown', x, y);
      drag('pointermove', x + (dx * 2.73) / 3.42, y + (dy * 2.73) / 3.42);
      drag('pointerup', x, y);
      return;
    }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 220));
    for (let i = 0; i < n; i++) {
      const move = new MouseEvent('mousemove', { bubbles: true, buttons: 0 });
      Object.defineProperties(move, { movementX: { value: dx / n }, movementY: { value: dy / n } });
      canvas.dispatchEvent(move);
    }
  };
  if (window.speechSynthesis) {
    window.speechSynthesis.speak = () => {};
  }
  if (window.AudioNode && window.AudioDestinationNode) {
    const { connect } = AudioNode.prototype;
    AudioNode.prototype.connect = function silence(output, ...rest) {
      if (output instanceof AudioDestinationNode) {
        return output;
      }
      return connect.call(this, output, ...rest);
    };
  } else if (window.AudioContext) {
    Object.defineProperty(window, 'AudioContext', { value: undefined });
  }
  window.framesList = [];
  window.longFrames = [];
  try {
    const observer = new PerformanceObserver((l) => window.longFrames.push(...l.getEntries().map((t) => [Math.round(t.startTime), Math.round(t.duration)])),);
    observer.observe({ entryTypes: ['longtask'] });
  } catch {
    /* WebKit may not support long task observation. */
  }
  let prev = 0;
  function tick(now) {
    window.framesList.push(Math.round(now - prev));
    if (window.framesList.length > 90) {
      window.framesList.shift();
    }
    prev = now;
    window.requestAnimationFrame(tick);
  }
  window.requestAnimationFrame(tick);
};

const state = (pg) => pg.evaluate(() => JSON.parse(window.render_game_to_text()));
async function page(browser, url, width, height, touch = false, opts = {}) {
  const pg = await browser.newPage({
    ignoreHTTPSErrors: !!opts.localTLS,
    viewport: { width, height },
    deviceScaleFactor: 1,
    hasTouch: touch,
    isMobile: touch,
    locale: 'zh-CN',
    acceptDownloads: true,
  });
  pg.setDefaultTimeout(22500);
  await pg.addInitScript(quiet);
  if (args.includes('webgl1')) {
    await pg.addInitScript(() => {
      const { getContext } = HTMLCanvasElement.prototype;
      HTMLCanvasElement.prototype.getContext = function compatible(mode, ...options) {
        return mode === 'webgl2' ? null : getContext.call(this, mode, ...options);
      };
    });
  }
  if (args.includes('baseline')) {
    await pg.addInitScript(() => {
      const { getExtension } = WebGLRenderingContext.prototype;
      WebGLRenderingContext.prototype.getExtension = function noInstancing(name) {
        return name.toLowerCase() === 'angle_instanced_arrays' ? null : getExtension.call(this, name);
      };
    });
  }
  if (opts.fixture) {
    await pg.route(url, (route) => route.fulfill({
        contentType: 'text/html; charset=utf-8',
        body: '<!doctype html><body style="margin:0" data-screen="fixture"><script src="./fixture.js"></script></body>',
      }),);
    await pg.route('**/fixture.js', (route) => route.fulfill({ contentType: 'text/javascript', body: opts.fixture }));
  }
  if (opts.radio) {
    await pg.routeWebSocket('**/ridge', (socket) => opts.radio.connect(socket));
  }
  if (opts.init) {
    await pg.addInitScript(opts.init);
  }
  if (opts.box) {
    const base = opts.box;
    await pg.route('https://s1.hdslb.com/**', (route) => route.fulfill({
        contentType: 'text/javascript',
        body: opts.unsupported
          ? 'window.toy={getContainerState(){throw Error("unavailable")},onContainerChange(){throw Error("onContainerChange is not supported on web")}}'
          : 'window.toy={state:{safeArea:{top:94,left:0,right:0,bottom:68}},async getContainerState(){return this.state},onContainerChange(f){window.resizeToy=(s)=>{this.state=s;f(s)}}}',
      }),);
    if (!opts.localTLS) {
      await pg.route(url, (route) => route.fulfill({ path: path.join(base, 'index.html'), contentType: 'text/html; charset=utf-8' }),);
    }
    if (!opts.localTLS) {
      const script = fs.readdirSync(base).find((s) => /^game\.[0-9a-f]{16}\.js$/.test(s));
      assert(script);
      await pg.route(`**/${script}`, (route) => route.fulfill({ path: path.join(base, script), contentType: 'text/javascript' }),);
    }
  }
  pg.on('console', (m) => {
    if (m.type() === 'error') {
      errors.push(m.text().slice(0, 512));
    }
    if (m.type() === 'warning' && args.includes('warnings')) {
      console.log(m.text().slice(0, 420));
    }
  });
  pg.on('pageerror', (e) => errors.push(e.stack || String(e)));
  const now = Date.now();
  await pg.goto(url, { waitUntil: 'load', timeout: 40000 });
  if (errors.length) {
    throw Error(errors[0]);
  }
  await pg.waitForFunction(() => typeof window.render_game_to_text === 'function');
  const metrics = await pg.evaluate(() => {
    const canvas = document.querySelector('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    const debug = gl.getExtension('WEBGL_debug_renderer_info');
    return [gl.getParameter(gl.VERSION), debug && gl.getParameter(debug.UNMASKED_RENDERER_WEBGL), window.longFrames];
  });
  console.log('ready', width, height, Date.now() - now, metrics);
  if (args.includes('webgl1')) {
    assert.match(metrics[0], /WebGL 1/);
  }
  if (args.includes('baseline')) {
    assert.equal((await state(pg)).screen.instancing, false);
  }
  return pg;
}
async function shot(pg, name) {
  if (args.includes('noshots') || (args.includes('only') && !args.includes(name))) {
    return state(pg);
  }
  await pg.waitForTimeout(200);
  const p = path.join(results, `${name}.png`);
  const dom = await pg.evaluate(() => {
    const c = document.querySelector('canvas');
    return [
      document.body.dataset.screen,
      c.width,
      c.height,
      document.querySelectorAll('canvas').length,
      window.framesList.slice(-5),
    ];
  });
  const v = await state(pg);
  const buffer = await pg.screenshot({ path: p, fullPage: true, timeout: 30000 });
  const q = await sharp(buffer).stats();
  assert(q.entropy > 1.8 && q.channels.slice(0, 3).some((c) => c.mean > 35) && q.isOpaque, `Bad screenshot ${name}`);
  assert.equal(dom[3], 1);
  assert.equal(v.screen.width, dom[1]);
  assert.equal(v.screen.height, dom[2]);
  console.log('view', name, v.mode, v.panel, v.screen.fps, v.screen.triangles, dom, Math.round(q.entropy * 10) / 10);
  fs.writeFileSync(path.join(results, `${name}.json`), JSON.stringify({ dom, state: v, entropy: q.entropy }));
  shots.push(name);
  if (errors.length) {
    throw Error(errors[0]);
  }
  return v;
}
async function tap(pg, cmd) {
  if (/^start(Walk|Team)\./.test(cmd)) {
    const prefix = cmd.split('.')[0];
    const choices = pg.locator('.trailChoices .choice');
    await choices.first().waitFor();
    assert.deepEqual(await choices.evaluateAll((buttons) => buttons.map((b) => b.dataset.do)), [`${prefix}.0`, `${prefix}.2`]);
    assert.match(await choices.last().innerText(), /环山原野（打磨中）/);
    // Exercise legacy save flows only inside this disposable test page.
    if (cmd.endsWith('.1')) await choices.first().evaluate((b, name) => b.setAttribute('data-do', name), cmd);
  }
  return pg.locator(`[data-do="${cmd}"]`).first().click();
}
async function press(pg, cmd) {
  await tap(pg, cmd);
  if (cmd === 'host' || cmd === 'solo') await tap(pg, (cmd === 'solo' ? 'startWalk' : 'startTeam') + (args.includes('long') ? '.1' : '.0'));
}
async function first(browser, url) {
  const pg = await page(browser, url, 1366, 768);
  await shot(pg, 'landing');
  const a = Date.now();
  await press(pg, 'solo');
  console.log('start', Date.now() - a, await pg.evaluate(() => window.longFrames));
  const v = await shot(pg, 'camp');
  assert.equal(v.mode, 'solo');
  await pg.waitForTimeout(1142);
  console.log('perf', await pg.evaluate(() => [window.longFrames, window.framesList.slice(-15)]));
  await press(pg, 'menu');
  await shot(pg, 'settings');
  await pg.close();
}
async function screens(browser, url) {
  for (const [w, h, name] of [
    [390, 844, 'tall'],
    [844, 390, 'wide'],
    [768, 1024, 'pad'],
    [360, 640, 'small'],
  ]) {
    const pg = await page(browser, url, w, h, true);
    await shot(pg, name);
    await press(pg, 'solo');
    await shot(pg, `${name}play`);
    await pg.close();
  }
  const pg = await page(browser, pathToFileURL(path.join(root, 'play.html')).href, 1280, 720);
  await shot(pg, 'local');
  await press(pg, 'solo');
  assert.equal((await state(pg)).kind, 'offline');
  await pg.close();
}
async function main() {
  fs.mkdirSync(results, { recursive: true });
  process.env.PORT = '0';
  process.env.SUMMIT_SAVES = path.resolve(results, '..', 'checkpoints');
  process.env.HOST = args.includes('lan') ? '0.0.0.0' : '127.0.0.1';
  const kit = args.includes('toyRooms') ? extract('online') : null;
  const site = kit ? await serveClient(kit) : null;
  let bundled = args.includes('archive') ? extract('online') : path.join(root, 'online');
  if (args.includes('portable')) {
    // Launch this test with the extracted runtime. Test that exact copy and
    // close the listener at the end, just as for the other browser tests.
    assert.equal(path.basename(path.dirname(process.execPath)), 'runtime');
    bundled = path.dirname(path.dirname(process.execPath));
    for (const file of ['server.cjs', 'web/index.html', 'web/game.js', 'toy.dat', 'pack-toy.cjs']) {
      assert.deepEqual(fs.readFileSync(path.join(bundled, file)), fs.readFileSync(path.join(root, 'online', file)));
    }
  }
  const { http, hub } = module.require(path.join(bundled, 'server.cjs'));
  let browser;
  try {
    if (!http.listening) {
      await once(http, 'listening');
    }
    const url = args.includes('deployed')
      ? 'https://rank.daifish.top/summit/'
      : `http://127.0.0.1:${http.address().port}/`;
    assert.equal((await fetch(url)).status, 200);
    const flags = ['--mute-audio', '--disable-speech-api', '--enable-gpu', '--disable-backgrounding-occluded-windows'];
    if (process.platform === 'win32' && !args.includes('software')) {
      flags.push('--use-angle=d3d11');
    }
    if (useKit) {
      browser = await webkit.launch({ headless: true, args: ['--mute-audio'] });
    } else {
      browser = await chromium.launch({ channel: 'chrome', headless: true, args: flags });
    }
    if (args.some(a => ['stamps', 'takeout', 'clues', 'insignia', 'scout', 'flight', 'signs', 'album', 'inputs', 'stroll', 'relayDuo'].includes(a))) {
      await checkTrails(browser, url, { args, page, shot, advance, trail, command, at, tap, press, openTrailSave, until, turnWalk, walkLive, state });
    }
    if (args.includes('wind')) await drift(browser, url);
    if (args.includes('brookDuo')) await followRiver(browser, url);
    if (args.includes('brook')) await module.require('./brook-checks.cjs')(browser, url, {
      args, page, shot, advance, trail, command, tap, openTrailSave, until, turnWalk, state, walkLive,
    });
    if (args.includes('supper') || args.includes('supperDuo')) await module.require('./supper-checks.cjs')(browser, url, {
      args, page, shot, advance, trail, command, tap, press, openTrailSave, until, turnWalk, state, walkLive,
    });
    if (args.includes('boardTogether')) await boardTogether(browser, url);
    if (args.includes('flock')) await assignParty(browser, url);
    if (args.includes('formats')) await formats(browser, url);
    if (args.includes('bands')) await longViews(browser, url);
    if (args.includes('spurs')) await spurs(browser, url);
    if (args.includes('open')) await openViews(browser, url);
    if (args.includes('field')) await across(browser, url);
    if (args.includes('hosted')) await crewCheck(browser, url);
    if (!args.length || args.includes('first')) {
      await first(browser, url);
    }
    if (args.includes('screens')) {
      await screens(browser, url);
    }
    if (args.includes('faces')) {
      await faceViews(browser, url);
    }
    if (args.includes('tilt')) await touchTilt(browser, url);
    if (args.includes('look')) {
      await mouseLook(browser, url);
    }
    if (args.includes('dye')) {
      await dressingRoom(browser, url);
    }
    if (kit) {
      await toyRooms(browser, url, http, kit);
    }
    if (args.includes('box')) {
      await embedded(browser, url);
    }
    if (args.includes('lan')) {
      await qrJoin(browser, url);
    }
    if (args.includes('nest')) {
      await towerOfBirds(browser, url);
    }
    if (args.includes('roam')) {
      await switchingNetworks(browser, url);
    }
    if (args.includes('duo')) {
      await duo(browser, url);
    }
    if (args.includes('catch')) {
      await catchToss(browser, url);
    }
    if (args.includes('portrait')) {
      await portrait(browser, url);
    }
    if (args.includes('court')) {
      await fieldTrip(browser, url);
    }
    if (args.includes('playBall')) {
      await rally(browser, url);
    }
    if (args.includes('touch')) {
      await mobile(browser, url);
    }
    if (args.includes('journey')) {
      const pg = await page(browser, url, 1120, 680);
      await journey(pg, { state, trail, command, tap, at, advance, until, shot });
      await hike(browser, url, pg);
    }
    if (args.includes('hike')) {
      await hike(browser, url);
    }
    if (args.includes('order')) {
      await bridge(browser, url);
    }
    if (args.includes('party')) {
      await party(browser, url);
    }
    if (args.includes('relay')) {
      await liveOrder(browser, url);
    }
    assert.deepEqual(errors, []);
    console.log('Verified', shots.join(', '));
  } finally {
    if (browser) {
      await browser.close();
    }
    for (const c of hub.clients) {
      c.close();
    }
    if (site) {
      site.close();
    }
    hub.close();
    http.close();
    if (errors.length) {
      console.log('console / page', errors.slice(0, 5));
    }
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

// This driver uses only visible controls and the public state snapshot.
async function until(pg, check, label, timeout = 5800) {
  const stop = Date.now() + timeout;
  let v;
  do {
    v = await state(pg);
    if (check(v)) {
      return v;
    }
    await pg.waitForTimeout(42);
  } while (Date.now() < stop);
  throw Error(`${label} ${JSON.stringify(v).slice(0, 1500)}`);
}
async function straight(pg, key, check) {
  await pg.keyboard.down(key);
  try {
    await until(pg, check, `reach ${key}`, 7800);
  } finally {
    await pg.keyboard.up(key);
  }
  await pg.waitForTimeout(320);
  return state(pg);
}
async function chat(pg, text, key = 'Enter') {
  await pg.keyboard.press(key);
  await pg.locator('#say').fill(text);
  await pg.keyboard.press('Enter');
}
async function dressingRoom(browser, url) {
  for (const [width, height, id] of [
    [1366, 768, 'outfit'],
    [390, 844, 'mobileFit'],
    [360, 640, 'compactFit'],
    [844, 390, 'wideFit'],
    [568, 320, 'oldFit'],
    [768, 1024, 'padFit'],
    [900, 940, 'squareFit'],
  ]) {
    const pg = await page(browser, url, width, height, id !== 'outfit');
    const pick = async (cmd) => {
      const target = pg.locator(`#overlay [data-do="${cmd}"]`).first();
      if (id !== 'outfit') {
        await target.tap();
      } else {
        await target.click();
      }
    };
    if (id === 'outfit') {
      await shot(pg, 'dayOne');
    }
    if (id === 'squareFit') {
      await shot(pg, 'square');
    }
    await press(pg, 'part.1');
    if (id === 'mobileFit') {
      await shot(pg, 'mobileWing');
    }
    await pg.locator('#paint [data-do="wing.6"]').click();
    await press(pg, 'part.2');
    await pg.locator('#paint [data-do="down.5"]').click();
    if (id === 'outfit') {
      await shot(pg, 'quickDye');
    }
    const quick = await state(pg);
    assert.equal(quick.identity.wing, 6);
    assert.equal(quick.identity.down, 5);
    assert.equal(quick.identity.color, 0);
    if (id === 'outfit') {
      await pg.mouse.click(width * 0.673, height * 0.535);
    } else if (height >= width) {
      await pg.touchscreen.tap(Math.round(width / 2), Math.round(height * 0.527));
    } else {
      await press(pg, 'identity');
    }
    assert.equal((await state(pg)).panel, 'identity');
    const name = '桃子茶';
    await pg.locator('#nick').fill(name);
    await pick('hat.1');
    await pick('swatch.4');
    await pick('wing.3');
    await pick('down.6');
    const style = await shot(pg, id);
    assert.deepEqual(style.identity, { name, color: 4, hat: 1, wing: 3, down: 6 });
    const fit = await pg.evaluate(() => {
      const a = document.getElementById('inside');
      const b = document.getElementById('mirror').getBoundingClientRect();
      const side = document.getElementById('sheet').getBoundingClientRect();
      return [a.scrollWidth - a.clientWidth, a.scrollHeight - a.clientHeight, b.width, b.height, side.y, side.bottom];
    });
    console.log('Fitting scroll, preview bounds', id, fit.map(Math.round));
    assert(fit[0] < 2 && fit[2] >= 110 && fit[3] > 104 && fit[4] > 0 && fit[5] <= height);
    await pick('reverse');
    if (id === 'outfit' || id === 'compactFit') {
      await shot(pg, `${id}Back`);
    }
    await pick('defaultDye');
    assert.equal((await state(pg)).identity.wing, 0);
    await pick('shuffle');
    await pick('wing.2');
    await pick('down.3');
    await pick('swatch.1');
    await pick('save');
    if (id === 'outfit') {
      await pg.reload();
      await until(pg, (v) => v.identity?.wing === 2, 'appearance restored');
    }
    const persona = (await state(pg)).identity;
    assert.deepEqual(persona, { name, color: 1, hat: 1, wing: 2, down: 3 });
    await press(pg, 'solo');
    const inGame = await until(pg, (v) => v.mode === 'solo', 'dressed solo');
    assert.equal(inGame.self.wing, 2);
    assert.equal(inGame.self.down, 3);
    if (id === 'outfit') {
      await shot(pg, 'dressed');
    }
    await pg.close();
  }
}
async function towerOfBirds(browser, url) {
  const a = await page(browser, url, 1280, 720);
  await press(a, 'host');
  const host = await until(a, (x) => x.mode === 'live' && x.panel === 'team', 'hosting a pile');
  await press(a, 'close');
  const phone = await page(browser, `${url}?room=${host.room}`, 390, 844, true);
  await phone.locator('[data-do=invite]').tap();
  await until(phone, (x) => x.mode === 'live', 'perch phone joined');
  const group = await createParty(url, host.room, 7);
  try {
    await a.keyboard.press('b');
    await press(a, 'perch');
    await until(phone, (x) => x.nearby?.kind === 'perch', 'shoulder invite');
    await phone.locator('#use').tap();
    const p = await until(phone, (x) => x.self.ride === 4 && x.self.seat === 1, 'joined stack');
    assert(Math.abs(p.self.y - host.self.y - 1.595) < 0.11);
    assert.equal(p.peers[0].holding.item, 'flare');
    await Promise.all(group.map((q) => q.walk({ x: 0.52, z: 1.4 })));
    for (let i = 0; i < 6; i++) {
      const n = await group[i].action('perch', 'perch', 0, host.self.id);
      assert.equal(n.i, i + 2);
    }
    await group[6].action('perch', 'fail', 0, host.self.id);
    await until(a, (x) => x.peers.filter((q) => q.ride === 4).length === 7, 'eight high');
    await a.waitForTimeout(2410);
    await shot(a, 'birdTower');
    await shot(phone, 'birdTowerPhone');
    await card(phone, 'tartStack');
    group[1].close();
    await until(phone, (x) => x.peers.find((q) => q.id === group[5].id).seat === 6, 'closed gap');
    group[2].move(1, 0, 4);
    await until(a, (x) => x.peers.find((q) => q.id === group[5].id).seat === 5, 'mid tier moved');
    await phone.locator('#jump').tap();
    await until(phone, (x) => x.self.ride === 0 && x.self.air, 'jump away');
    await until(a, (x) => x.peers.find((q) => q.id === group[5].id).seat === 4, 'jump gap');
    await a.keyboard.down('s');
    await until(a, (x) => x.self.z < -0.36 && x.self.ride === 0, 'base walks away');
    await a.keyboard.up('s');
    await until(a, (x) => x.peers.find((q) => q.id === group[0].id).seat === 0, 'new base');
    assert.equal((await state(a)).self.holding.item, 'flare');
    console.log(
      'Eight-height stack: mobile entry, photo, ninth denied, layer correction on disconnect, walk and jump. One hand preserved.',
    );
  } finally {
    group.forEach((q) => q.close());
    await phone.close();
    await a.close();
  }
}
async function duo(browser, url) {
  const a = await page(browser, url, 1280, 720, false);
  await press(a, 'identity');
  await a.locator('#nick').fill('领队 甲');
  await a.locator('#morePaint [data-do="swatch.0"]').click();
  await press(a, 'wing.2');
  await press(a, 'down.5');
  await press(a, 'save');
  await press(a, 'host');
  const v = await until(a, (x) => x.mode === 'live' && x.panel === 'team', 'hosting');
  assert.equal(v.self.wing, 2);
  assert.equal(v.self.down, 5);
  const code = v.room;
  assert.match(code, /^\d{6}$/);
  assert.equal(v.self.holding.item, 'flare');
  const invite = await a.locator('#inviteLink').inputValue();
  assert.equal(invite, `${url}?room=${code}`);
  await shot(a, 'team');
  await press(a, 'close');
  const b = await page(browser, invite, 390, 844, true);
  if (!(await b.locator('#paint').isVisible())) {
    await press(b, 'part.0');
  }
  await b.locator('#paint [data-do="swatch.3"]').tap();
  await b.locator('[data-do=invite]').tap();
  const visitor = await until(b, (x) => x.mode === 'live' && !x.leader, 'join');
  assert.equal(visitor.peers[0].down, 5);
  assert.equal(visitor.peers[0].wing, 2);
  assert.equal(visitor.room, code);
  assert.equal(visitor.self.color, 3);
  assert.equal(visitor.self.holding, null);
  assert.equal(visitor.peers[0].name, '领队 甲');
  await until(a, (x) => x.peers?.length === 1, 'guest arrived');
  await chat(b, '蛋挞给我留俩！');
  await until(a, (x) => x.chat.includes('蛋挞'), 'proximity message');
  await a.keyboard.press('c');
  await until(b, (x) => x.peers[0].mood === 4, 'point');
  await shot(b, 'mixmobile');
  await a.keyboard.press('r');
  await until(b, (x) => !!x.signal, 'flare');
  await shot(a, 'leaderSignal');
  await a.keyboard.press('x');
  await until(b, (x) => x.self.holding?.item === 'flare', 'pass hand');
  await until(a, (x) => x.self.holding === null, 'host empty');
  await b.locator('#tool').tap();
  await until(b, (x) => x.toast?.includes('领队'), 'visitor not authorized');
  await shot(b, 'guestitem');
  const direction = game.bearing(visitor.self, visitor.peers[0]);
  await turnWalk(b, [], direction - Math.PI, 0.26);
  await until(b, x => !x.passTo, 'aimed away');
  assert(await b.locator('#receiver').isHidden());
  await b.keyboard.press('x');
  assert.equal((await state(b)).self.holding?.item, 'flare');
  await turnWalk(b, [], direction, 0.26);
  await until(b, x => x.passTo === visitor.peers[0].id, 'face an empty-handed friend');
  assert(await b.locator('#receiver').isVisible());
  await shot(b, 'handToLeader');
  await b.locator('#give').tap();
  await until(a, (x) => x.self.holding?.item === 'flare', 'pass back');
  await a.keyboard.press('q');
  await until(b, (x) => x.drops.length === 1, 'drop synced');
  await straight(a, 'd', (x) => x.self.x > 4.15);
  const rack = await straight(a, 'w', (x) => x.self.z > 8.38);
  assert.equal(rack.nearby?.label, '拿扩音器', JSON.stringify(rack));
  await a.keyboard.press('e');
  await until(a, (x) => x.self.holding?.item === 'horn', 'take horn');
  await chat(a, '七百杯一起喝！', 'r');
  await until(b, (x) => x.horn.includes('七百杯'), 'all-room announcement');
  await shot(a, 'horn');
  await b.locator('#follow').tap();
  await until(b, (x) => x.following && x.self.z > 4.8, 'companion catches up');
  await shot(b, 'follow');
  await b.keyboard.press('s');
  await until(b, (x) => !x.following, 'manual exit');
  await a.keyboard.press('Tab');
  await a.locator('[data-do=quiet]').click();
  await until(b, (x) => x.quiet, 'chat mute');
  await a.locator('[data-do=lock]').click();
  await until(b, (x) => x.locked, 'locking room');
  await a.reload();
  await a.locator('[data-do=resume]').click();
  const after = await until(a, (x) => x.mode === 'live', 'restore');
  assert.equal(after.self.id, v.self.id);
  assert.equal(after.self.holding.item, 'horn');
  assert.equal(after.locked, true);
  assert(after.self.z > 8);
  assert.equal(after.room, code);
  await press(a, 'team');
  await press(a, `member.${visitor.self.id}`);
  await press(a, `lead.${visitor.self.id}`);
  await until(b, (x) => x.leader, 'leadership');
  await until(a, (x) => !x.leader, 'relinquish');
  await b.locator('#group').tap();
  await b.locator(`[data-do="member.${v.self.id}"]`).tap();
  await b.locator(`[data-do="boot.${v.self.id}"]`).tap();
  await until(a, (x) => x.mode === 'title' && x.toast?.includes('移出'), 'removed');
  await until(b, (x) => !x.peers.length && x.drops.some((d) => d[0] === 'horn'), 'tool recovered');
  await a.close();
  await b.close();
  console.log('Duo verified including restore, leadership, gestures, text, hand-offs, following and moderation.');
}

async function mobile(browser, url) {
  const pg = await page(browser, url, 360, 640, true);
  await pg.locator('[data-do=solo]').tap();
  await tap(pg, 'startWalk.0');
  await shot(pg, 'pocket');
  if (!useKit) {
    const c = await pg.context().newCDPSession(pg);
    const fingers = (type, coords) => c.send('Input.dispatchTouchEvent', { type, touchPoints: coords.map(([x, y], id) => ({ x, y, id })) });
    await fingers('touchStart', [[75, 518]]);
    await fingers('touchMove', [[75, 463]]);
    await until(pg, (x) => x.self.z > 1, 'thumb stick');
    await fingers('touchStart', [
      [75, 463],
      [312, 533],
    ]);
    await until(pg, (x) => x.self.air, 'jump while walking');
    await until(pg, (x) => x.self.gliding, 'glide');
    await shot(pg, 'touchglide');
    await fingers('touchEnd', []);
    await until(pg, (x) => !x.self.air, 'touchdown');
    const end = await state(pg);
    assert(end.self.z > 4, 'no movement');
    await fingers('touchStart', [[305, 317]]);
    await fingers('touchMove', [[209, 316]]);
    await fingers('touchEnd', []);
    await until(pg, (x) => x.yaw < -0.35, 'camera drag');
    await c.detach();
  }
  await pg.locator('#emoteBtn').tap();
  await until(pg, (v) => v.panel === 'emote', 'emote touch', 2000);
  await pg.locator('[data-do="mood.3"]').tap();
  await until(pg, (x) => x.self.mood === 3, 'heart');
  await pg.locator('#menu').tap();
  await pg.locator('#inside [data-do=gear]').tap();
  await pg.locator('[data-do="quality.1"]').tap();
  await until(pg, (x) => x.screen.quality === 0, 'economy mode');
  await shot(pg, 'mobilegear');
  await pg.locator('#overlay header [data-do=close]').tap();
  await pg.locator('#chatBtn').tap();
  await pg.locator('#say').fill('椰子鸡！');
  await pg.locator('#typing [type=submit]').tap();
  await until(pg, (x) => x.chat.includes('椰子鸡'), 'touch typing');
  await pg.locator('#eye').tap();
  await until(pg, (x) => x.eye, 'eye level');
  await pg.close();
}

// Walk using the same inputs as a person. Advance physics between the down
// and up events in the same browser task to avoid real-time overshooting.
async function turnWalk(pg, steps = [], direction = null, tiltTo = null) {
  return pg.evaluate(
    ({ points, yaw, pitch }) => {
      const read = () => JSON.parse(window.render_game_to_text());
      const camera = (ang, tilt) => {
        if (ang === null && tilt === null) {
          return;
        }
        const pos = read();
        const unit = Math.max(340, Math.min(window.innerWidth, window.innerHeight, 900)) / 2.73;
        const x = ang === null ? 0 : (ang - pos.yaw) * unit;
        const y = tilt === null ? 0 : (tilt - pos.pitch) * (unit / 0.789);
        window.simulateLook(x, y);
      };
      const key = (code, down) => window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true }));
      for (const target of points) {
        const { self } = read();
        const dx = target.x - self.x;
        const dz = target.z - self.z;
        const d = Math.hypot(dx, dz);
        if (d < 0.1) {
          continue;
        }
        camera(Math.atan2(dx, dz), null);
        key('ShiftLeft', true);
        key('KeyW', true);
        window.advanceTime((d / 6.15) * 1000);
        key('KeyW', false);
        key('ShiftLeft', false);
        window.advanceTime(420);
      }
      camera(yaw, pitch);
      window.advanceTime(110);
      return read();
    },
    { points: steps, yaw: direction, pitch: tiltTo },
  );
}
const advance = async (pg, ms) => pg.evaluate((n) => {
    window.advanceTime(n);
    return JSON.parse(window.render_game_to_text());
  }, ms);
async function trail(pg, target, yaw = 0, pitch = 0.335) {
  let v = await state(pg);
  if (target.device) {
    const stand = game.footing(target, game.bearing(target, v.self));
    assert(stand && game.distance(stand, target) <= (target.device === 'picnic' ? 3.6 : 2.6));
    target = stand;
  }
  for (let i = 0; i < 3; i++) {
    const steps = game.route(v.self, target);
    assert(steps.length, JSON.stringify({ from: v.self, target }));
    v = await turnWalk(pg, steps, yaw, pitch);
    if (game.distance(v.self, target) < 1.04) {
      return v;
    }
  }
  throw Error(`could not walk to ${JSON.stringify({ target, v })}`);
}
async function command(pg, code = 'e', ms = 430) {
  await pg.keyboard.press(code);
  return advance(pg, ms);
}
async function at(pg, target, kind, yaw = 0, pitch = 0.335) {
  const v = await trail(pg, target, yaw, pitch);
  assert.equal(v.nearby?.kind, kind, JSON.stringify({ target, v }));
  return command(pg);
}
async function hike(browser, url, arrival) {
  const pg = arrival ?? (await page(browser, url, 1120, 680));
  const view = async (name) => {
    if (args.includes('frames')) {
      await shot(pg, name);
    }
  };
  if (!arrival) await press(pg, 'solo');
  const entry = await until(pg, (v) => v.mode === 'solo', 'solo trek');
  assert.equal(entry.cups, 699);
  const { stalls, prizes, baskets, plates, dinner, picnic, summit, cables, pt } = game;
  let v = await at(pg, stalls[0], 'serve', -1.24);
  assert.equal(v.self.holding?.item, 'tea');
  assert.equal(v.cups, 700);
  v = await command(pg);
  assert.equal(v.self.holding?.item, 'tea');
  assert(!v.toast);
  assert(await pg.locator('#carrying.need-space #throw').isVisible());
  await view('handsFull');
  if (args.includes('toggles')) {
    for (const enabled of [true, false]) {
      await press(pg, 'menu');
      await press(pg, 'gear');
      await press(pg, 'tips');
      await press(pg, 'close');
      const held = await command(pg);
      assert.equal(held.self.holding.item, 'tea');
      assert.equal(/一件/.test(held.toast ?? ''), enabled);
      assert.equal(await pg.locator('body.immersive').count(), enabled ? 0 : 1);
    }
  }
  v = await command(pg, 'r');
  assert(v.self.rush > 45 && !v.self.holding);
  assert.equal(await pg.locator('#carrying.need-space').count(), 0);
  await view('tea');
  await command(pg, 'Space', 120);
  v = await command(pg, 'Space', 1500);
  assert(v.hop >= 1 && !v.self.air);
  v = await at(pg, stalls[1], 'serve');
  assert.equal(v.self.holding.item, 'juice');
  v = await command(pg, 'r');
  assert.equal(v.meal, 3);
  v = await at(pg, game.pearlSpot, 'bead', 0, 0.266);
  assert.equal(v.self.holding?.item, 'pearl');
  await view('cup');
  v = await command(pg, 'r', 925);
  assert.equal(v.earned, 1, JSON.stringify(v));
  const pearlSnout = prizes[0];
  v = await at(pg, pt(pearlSnout.x - 1.2, pearlSnout.z - 1.2), 'carry', 0.28);
  assert.equal(v.self.holding?.item, 'snout');
  await view('boba');
  v = await command(pg, 'r', 177);
  assert.equal(v.self.holding?.item, 'snout');
  assert.equal(v.self.mood, 9);
  await view('sniff');
  await command(pg, 'v', 172);
  await view('snoutEye');
  await command(pg, 'v', 168);
  v = await command(pg, 'q', 550);
  assert(!v.self.holding && v.drops.length === 1);
  v = await command(pg);
  assert.equal(v.self.holding?.item, 'snout');
  v = await at(pg, baskets[0], 'basket');
  assert.equal(v.shipped, 1);
  await view('cargo');
  v = await at(pg, stalls[2], 'serve', 1.11);
  assert.equal(v.self.holding?.n, 8);
  await view('coat');
  await trail(pg, pt(-17, 111.1), 0, 0.385);
  await view('waiting');
  for (const i of [1, 0, 2, 3]) {
    v = await at(pg, plates[i], 'plate', 0, 0.69);
    if (i === 2) {
      await view('tarts');
    }
  }
  assert.equal(v.plates, 15);
  assert.equal(v.earned, 3);
  await advance(pg, 890);
  v = await at(pg, prizes[1], 'carry');
  assert.equal(v.self.holding.item, 'snout');
  v = await at(pg, baskets[1], 'basket');
  assert.equal(v.shipped, 3);
  assert.equal(v.delivered, 0);
  v = await at(pg, cables[0][0], 'zip');
  assert.equal(v.self.ride, 1);
  await advance(pg, 2750);
  await view('zip');
  v = await advance(pg, 6200);
  assert(!v.self.air && !v.self.ride);
  console.log('Crossed to far side', v.self.z, 'at', v.now);
  await trail(pg, pt(11, 266), -0.21, 0.197);
  await view('grove');
  v = await at(pg, stalls[4], 'serve', 0.5);
  assert.equal(v.self.holding.item, 'soup');
  await command(pg, 'r');
  v = await command(pg);
  assert.equal(v.self.holding.item, 'soup');
  await command(pg, 'q');
  await trail(pg, stalls[5], -0.91, 0.484);
  v = await advance(pg, 2130);
  assert.equal(v.earned, 7, JSON.stringify(v));
  await view('coconut');
  await command(pg);
  v = await command(pg, 'r');
  assert.equal(v.self.ate, 51);
  await trail(pg, pt(2, 436), 0.245, 0.26);
  await view('cafe');
  v = await at(pg, stalls[3], 'serve', 1.09);
  assert.equal(v.self.holding?.item, 'chicken');
  await view('chicken');
  v = await at(pg, dinner, 'deliver', 0, 0.39);
  assert.equal(v.earned, 15, JSON.stringify(v));
  assert.equal(v.meal, 63);
  await view('supper');
  await trail(pg, pt(7, 501), 0, 0.24);
  await view('bells');
  await trail(pg, pt(14, 592), -0.28, 0.253);
  await view('snow');
  await trail(pg, pt(18.9, 584.8), 0, 0.29);
  await view('parcels');
  for (const i of [0, 1]) {
    v = await at(pg, game.parcels[i], 'carry');
    assert.equal(v.self.holding.item, 'snout');
    assert.equal(v.self.holding.n, i);
    await trail(pg, pt(0, 661), 0.16, 0.127);
    if (!i) {
      await view('lastmile');
    }
    v = await at(pg, game.summit, 'socket');
    assert.equal(v.delivered, i === 0 ? 1 : 3);
    if (!i) {
      v = await command(pg);
      assert(!v.lit);
      await press(pg, 'team');
      await press(pg, 'warp.5');
      await until(pg, (a) => a.self.z < 596, 'back for second snout');
    }
  }
  await trail(pg, pt(0, 661), 0.16, 0.127);
  await view('tower');
  v = await at(pg, summit, 'light');
  assert(v.lit, JSON.stringify(v));
  await advance(pg, 3830);
  await view('beacon');
  await advance(pg, 8410);
  v = await at(pg, picnic, 'table', -0.71);
  assert.equal(v.self.mood, 1);
  await view('banquet');
  v = await at(pg, summit, 'whale');
  assert.equal(v.self.ride, 3);
  v = await advance(pg, 32300);
  assert(v.self.y > 87);
  await view('whale');
  await command(pg, 'p', 0);
  await until(pg, (q) => q.panel === 'photo', 'photo panel');
  if (args.includes('frames')) {
    const download = pg.waitForEvent('download');
    await press(pg, 'download');
    const photo = await download;
    const file = path.join(results, 'postcard.jpg');
    await photo.saveAs(file);
    const stats = await sharp(file).stats();
    assert(stats.entropy > 1.8 && stats.isOpaque && stats.channels[1].mean > 35);
    console.log('Travel photo', photo.suggestedFilename(), stats.entropy);
  }
  await press(pg, 'close');
  if (args.includes('angles')) {
    const saved = await state(pg);
    const shift = (7.4 - (saved.now % 7.4) + 0.21) % 7.4;
    await advance(pg, shift * 1000);
    for (const [name, angle, tilt] of [
      ['whaleSide', -1.02, 0.397],
      ['whaleFront', 0, 0.16],
      ['whaleRight', 1.16, 0.223],
    ]) {
      const { self } = await state(pg);
      await turnWalk(pg, [], self.facing + Math.PI + angle, tilt);
      const riding = await shot(pg, name);
      assert.equal(riding.self.ride, 3);
    }
  }
  v = await command(pg, 'Space', 450);
  assert(v.self.air && v.self.ride === 0);
  if (args.includes('angles')) {
    await pg.keyboard.down('Space');
    await turnWalk(pg, [], v.self.facing, 0.422);
    v = await advance(pg, 540);
    assert(v.self.gliding);
    await shot(pg, 'soaring');
    await turnWalk(pg, [], v.self.facing + Math.PI - 0.39, 0.276);
    await shot(pg, 'soarFront');
    await pg.keyboard.up('Space');
  }
  console.log('Hike complete', v.elapsed, v.self.distance, 'm', v.meal, v.earned);
  await pg.close();
}

async function bridge(browser, url) {
  const pg = await page(browser, url, 1120, 655);
  const view = async (name) => {
    if (args.includes('frames')) {
      await shot(pg, name);
    }
  };
  const { pt, brewer, callers, cableSend, cableReceive, drinks } = game;
  await press(pg, 'solo');
  await until(pg, (v) => v.mode === 'solo', 'order start');
  let v = await trail(pg, pt(-37, 133.26), 0, 0.21);
  assert(!v.ticket);
  await view('orderSouth');
  assert(
    await pg.evaluate(
      () => document.body.classList.contains('immersive') &&
        ['area', 'tips', 'story'].every((id) => document.getElementById(id).hidden) &&
        !document.getElementById('group').textContent.trim(),
    ),
  );
  const cups = [1, 0, 2];
  for (const i of cups) {
    v = await at(pg, brewer[i], 'cup', 0, 0.33);
    assert.equal(v.self.holding.item, drinks[i]);
    if (i === 1) await view('teaCarry');
    v = await at(pg, cableSend[2 - i], 'load', 0, 0.15);
    assert.equal(v.self.holding, null);
    if (i === 0) await view('orderSend');
  }
  assert.equal(v.earned, 0);
  assert.deepEqual(v.rails, [2, 1, 0]);
  await trail(pg, pt(-26, 170), 0, 0.267);
  await view('bridge');
  v = await trail(pg, pt(-37, 210.5), 0, 0.067);
  assert.equal(v.ticket.length, 3);
  assert.equal(new Set(v.ticket).size, 3);
  const wants = v.ticket;
  await view('arrived');
  await trail(pg, pt(-37, 213.65), 0, 0.04);
  await view('orderNorth');
  for (const i of [2, 0, 1]) {
    v = await at(pg, cableReceive[2 - wants[i]], 'unload', 0, 0.064);
    assert.equal(v.self.holding.item, drinks[wants[i]]);
    if (i === 0) {
      v = await at(pg, callers[1], 'guest', 0, 0.01);
      assert.equal(v.tables[1], wants[i]);
      assert(!v.self.holding);
      assert.equal(v.tables[2], wants[2]);
      await view('wrongOrder');
      v = await command(pg);
      assert.equal(v.tables[1], -1);
      assert.equal(v.self.holding.item, drinks[wants[i]]);
    }
    v = await at(pg, callers[i], 'guest', 0, 0.057);
    assert.equal(v.tables[i], wants[i]);
    assert(!v.self.holding);
  }
  assert.equal(v.earned, 32);
  await trail(pg, pt(-37, 212.6), 0, 0.15);
  await view('orderWin');
  v = await at(pg, game.prizes[5], 'carry');
  assert.equal(v.self.holding.item, 'snout');
  assert.equal(v.self.holding.n, 5);
  await pg.close();
  console.log('Three independent physical orders, wrong delivery, pickup, non-sequential completion verified', wants);
}

async function checkToolbar(pg) {
  const obscured = await pg.evaluate(() => Array.from(document.querySelectorAll('#tool,#give,#throw,#jump'))
      .filter((btn) => btn.offsetWidth && !btn.hidden)
      .filter((btn) => {
        const box = btn.getBoundingClientRect();
        return (
          box.left < 0 ||
          box.bottom > window.innerHeight ||
          box.right > window.innerWidth ||
          !btn.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2))
        );
      })
      .map((btn) => btn.id),);
  assert.deepEqual(obscured, []);
  if (!args.includes('frames') || args.includes('noshots') || (args.includes('only') && !args.includes('party'))) {
    return;
  }
  // WebGL and UI must both be visible. Check the actual screenshot, in
  // addition to the DOM hit test, for the cream background on the tool.
  const r = await pg.locator('#tool').boundingBox();
  const pixel = await sharp(path.join(results, 'party.png'))
    .extract({
      left: Math.ceil(r.x),
      top: Math.ceil(r.y) + 10,
      width: Math.floor(r.width) - 2,
      height: Math.floor(r.height) - 15,
    })
    .removeAlpha()
    .raw()
    .toBuffer();
  let cream = 0;
  for (let i = 0; i < pixel.length; i += 3) {
    if (pixel[i] > 247 && pixel[i + 1] > 242 && pixel[i + 2] > 225) {
      cream++;
    }
  }
  assert(cream > pixel.length / 12, 'held item clipped');
}
async function party(browser, url) {
  const pg = await page(browser, url, 980, 580, true);
  await press(pg, 'host');
  const host = await until(pg, (v) => v.mode === 'live', 'created');
  await press(pg, 'close');
  const companions = await createParty(url, host.room, 31, true);
  try {
    const partyState = await until(pg, (v) => v.peers.length === 31, 'full crowd');
    assert.equal(partyState.need, 4);
    const birds = [partyState.self, ...partyState.peers];
    assert.equal(new Set(birds.map((p) => p.name)).size, 32);
    assert.equal(new Set(birds.map((p) => [p.color, p.wing, p.down].join())).size, 32);
    console.log('32 unique colour combinations and names for first-time players');
    await pg.waitForTimeout(1560);
    const perf = (await state(pg)).screen;
    console.log('close crowd', perf);
    if (args.includes('frames')) {
      await shot(pg, 'party');
    }
    await checkToolbar(pg);
    await pg.locator('#tool').tap();
    await until(pg, (v) => v.signal, 'tap visible flare');
    for (let i = 0; i < 10; i++) {
      companions[i].act('mood', i % 8);
    }
    for (let i = 10; i < 14; i++) {
      companions[i].act('chat', 0, '下山得喝七百杯！');
    }
    await until(pg, (v) => v.chat.includes('七百杯'), 'chatter');
    if (args.includes('frames')) {
      await shot(pg, 'talkers');
    }
    const collisions = await pg.evaluate(() => {
      const visible = Array.from(document.querySelectorAll('.who:not([hidden]), #recent div:not([hidden])'), (el) => el.getBoundingClientRect(),);
      return visible.filter((a, k) => visible.some((b, j) => j !== k && a.x < b.right && a.right > b.x && a.y < b.bottom && a.bottom > b.y),).length;
    });
    assert.equal(collisions, 0);
    await pg.locator('#menu').tap();
    await pg.locator('#inside [data-do=gear]').tap();
    await pg.locator('[data-do="quality.1"]').tap();
    await pg.locator('#overlay header [data-do=close]').tap();
    await pg.waitForTimeout(2560);
    const lean = (await state(pg)).screen;
    console.log('low crowd', lean);
    assert.equal(lean.quality, 0);
    if (args.includes('frames')) {
      await shot(pg, 'partyLow');
    }
    for (const who of companions) {
      who.act('exit');
    }
    const empty = await until(pg, (v) => v.peers.length === 0, 'room emptied');
    assert.equal(empty.need, 2);
    await pg.close();
  } finally {
    companions.forEach((p) => p.close());
  }
}

// Long real-time route in live rooms. Only the synthetic pointer in the
// disposable page moves. The player travels at normal speed on the server.
async function walkLive(pg, target, endYaw = 0, endPitch = 0.26) {
  const initial = await state(pg);
  const course = game.route(initial.self, target);
  const end = await pg.evaluate(
    async ({ steps, yaw, pitch }) => {
      const read = () => JSON.parse(window.render_game_to_text());
      const unit = Math.max(340, Math.min(window.innerWidth, window.innerHeight, 900)) / 2.73;
      const key = (code, down) => window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true }));
      const rotate = (v, aim, tilt) => {
        window.simulateLook((aim - v.yaw) * unit, (tilt - v.pitch) * (unit / 0.789));
      };
      let idx = 0;
      let last = 0;
      let min = Infinity;
      const frame = () => new Promise((resolve) => {
          window.requestAnimationFrame(resolve);
        });
      key('ShiftLeft', true);
      key('KeyW', true);
      let now = performance.now();
      while (idx < steps.length) {
        const v = read();
        const goal = steps[idx];
        const dx = goal.x - v.self.x;
        const dz = goal.z - v.self.z;
        const d = Math.hypot(dx, dz);
        if (d < 0.54) {
          idx++;
          min = Infinity;
          now = performance.now();
          continue;
        }
        if (d + 0.1 < min) {
          min = d;
          now = performance.now();
        }
        if (performance.now() - now > 4500) {
          break;
        }
        const direction = Math.atan2(dx, dz);
        rotate(v, direction, 0.243);
        const timing = await frame();
        if (timing - last < 11) {
          await frame();
        }
        last = timing;
      }
      key('ShiftLeft', false);
      key('KeyW', false);
      rotate(read(), yaw, pitch);
      return idx;
    },
    { steps: course, yaw: endYaw, pitch: endPitch },
  );
  await pg.waitForTimeout(336);
  const v = await state(pg);
  assert.equal(end, course.length, JSON.stringify({ target, goal: course[end], v }));
  assert(game.distance(v.self, target) < 0.7, JSON.stringify({ target, v }));
  return v;
}
async function liveOrder(browser, url) {
  const a = await page(browser, url, 1240, 690);
  await press(a, 'host');
  const seed = await until(a, (v) => v.mode === 'live', 'opened');
  await press(a, 'close');
  const b = await page(browser, `${url}?room=${seed.room}`, 390, 844, true);
  await b.locator('[data-do=invite]').tap();
  await until(b, (v) => v.mode === 'live', 'guest');
  const inspect = async (pg, name) => {
    if (args.includes('frames')) {
      await shot(pg, name);
    }
  };
  const { pt, callers, brewer, cableSend, cableReceive, drinks } = game;
  await a.keyboard.press('q');
  await until(a, (v) => !v.self.holding, 'freed the hand');
  const [south, north] = await Promise.all([
    walkLive(a, pt(-37, 136), 0, 0.191),
    walkLive(b, pt(-37, 213.86), 0, 0.037),
  ]);
  assert(!south.ticket);
  assert.equal(north.ticket.length, 3);
  await until(a, (x) => x.peers[0].z > 213, 'caught up on north shore');
  await inspect(b, 'mobileNorth');
  for (const i of [2, 0, 1]) {
    const drink = north.ticket[i];
    await Promise.all([walkLive(b, callers[i], 0, 0.02), walkLive(a, brewer[drink], 0, 0.265)]);
    await b.locator('#use').tap();
    await until(a, (v) => v.teaFlag === drink, 'other bank signal');
    await a.keyboard.press('e');
    await until(a, (v) => v.self.holding?.item === drinks[drink], 'took a drink');
    const lane = (i + 1) % 3;
    await Promise.all([walkLive(b, cableReceive[lane], Math.PI, 0.04), walkLive(a, cableSend[lane], 0, 0.11)]);
    await a.keyboard.press('e');
    await until(b, (v) => v.rails[lane] === drink, 'basket left');
    if (i === 2) await inspect(a, 'signalAcross');
    await until(b, (v) => v.nearby?.kind === 'unload', 'arrived on the north side');
    await b.locator('#use').tap();
    await until(a, (v) => v.peers[0].holding?.item === drinks[drink], 'guest received');
    await walkLive(b, callers[i], 0, 0.04);
    if (i === 0) await inspect(b, 'mobileOrder');
    await b.locator('#use').tap();
    await until(a, (v) => v.tables[i] === drink, 'at the right table');
  }
  await until(b, (v) => v.earned === 32, 'prize');
  await walkLive(b, game.prizes[5], 0, 0.23);
  await b.locator('#use').tap();
  await until(a, (v) => v.peers[0].holding?.item === 'snout', 'guest took snout');
  await inspect(b, 'mobileSnout');
  await a.close();
  await b.close();
  console.log('Two live browsers shared cups across the gorge at normal speed.');
}

async function card(pg, name) {
  const before = await state(pg);
  if (await pg.locator('#camera').isVisible()) {
    await press(pg, 'photo');
  } else {
    await press(pg, 'menu');
    await pg.locator('#inside [data-do=photo]').tap();
  }
  const plain = await pg.locator('.postcard').getAttribute('src');
  await press(pg, 'portrait');
  const grouped = await pg.locator('.postcard').getAttribute('src');
  assert.notEqual(plain, grouped);
  assert(grouped.startsWith('data:image/jpeg;base64,'));
  const photo = Buffer.from(grouped.split(',')[1], 'base64');
  const stats = await sharp(photo).stats();
  assert(stats.entropy > 2.02 && stats.channels[1].mean > 40 && stats.isOpaque);
  if (args.includes('frames') && !args.includes('noshots')) {
    await shot(pg, name);
    fs.writeFileSync(path.join(results, `${name}.jpg`), photo);
  }
  await press(pg, 'againPhoto');
  await press(pg, 'close');
  const after = await state(pg);
  assert.equal(after.self.holding?.item, before.self.holding?.item);
  assert(Math.abs(after.yaw - before.yaw) < 0.015);
  assert(Math.abs(after.self.facing - before.self.facing) < 0.015);
}
async function portrait(browser, url) {
  const pg = await page(browser, url, 1366, 768);
  await press(pg, 'solo');
  await until(pg, (v) => v.mode === 'solo', 'photo outing');
  const { stalls, pt, gear } = game;
  await at(pg, stalls[0], 'serve', -1.27);
  await command(pg, 'v');
  await trail(pg, pt(-0.4, 11.5), 0, 0.21);
  await shot(pg, 'handTea');
  await trail(pg, gear[1], 0, 0.21);
  const offer = await shot(pg, 'handFull');
  assert(!offer.use?.includes('先腾手'));
  assert.equal(await pg.locator('#use').getAttribute('aria-label'), '手里只能拿一件');
  await command(pg, 'e');
  assert.equal((await state(pg)).self.holding.item, 'tea');
  await command(pg, 'r');
  await command(pg, 'e');
  assert.equal((await state(pg)).self.holding.item, 'horn');
  await trail(pg, pt(1, 31), -0.18, 0.264);
  await shot(pg, 'handHorn');
  await card(pg, 'soloHero');
  await pg.close();
}
async function catchToss(browser, url) {
  const a = await page(browser, url, 1280, 720);
  await press(a, 'host');
  const seed = await until(a, (v) => v.mode === 'live', 'camp set up');
  await press(a, 'close');
  const b = await page(browser, `${url}?room=${seed.room}`, 390, 844, true);
  await b.locator('[data-do=invite]').tap();
  await until(b, (v) => v.mode === 'live', 'catcher');
  await until(a, (v) => v.peers.length === 1, 'guest present');
  assert.notEqual((await state(b)).self.color, seed.self.color, 'different default colours');
  await card(b, 'duet');
  await a.keyboard.press('v');
  await shot(a, 'handFlare');
  const catcher = await walkLive(b, game.pt(seed.self.x, seed.self.z + 9.33), Math.PI, 0.195);
  assert(!catcher.self.holding);
  await a.keyboard.down('q');
  await until(a, (v) => v.power > 0.586, 'wind up');
  await a.keyboard.up('q');
  await until(b, (v) => v.nearby?.label.includes('接住'), 'airborne prop');
  await b.locator('#use').tap();
  await until(b, (v) => v.self.holding?.item === 'flare', 'caught');
  const end = await until(
    a,
    (v) => !v.self.holding && v.drops.length === 0 && v.peers[0].holding?.item === 'flare',
    'unique owner',
  );
  console.log('Caught before landing', end.peers[0].holding);
  await b.locator('#eye').tap();
  await shot(b, 'handMobile');
  await b.close();
  await a.close();
}

function extract(name) {
  const entries = unzipSync(fs.readFileSync(path.join(root, `${name}.zip`)));
  const base = fs.mkdtempSync(path.resolve(results, `../test-${name}-`));
  for (const [key, value] of Object.entries(entries)) {
    const dest = path.resolve(base, key);
    assert(dest.startsWith(base + path.sep));
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, value);
  }
  return base;
}
async function qrJoin(browser, url) {
  const a = await page(browser, url, 1366, 768);
  await press(a, 'host');
  const seed = await until(a, (v) => v.mode === 'live' && v.panel === 'team', 'LAN host');
  const link = await a.locator('#inviteLink').inputValue();
  if (link.startsWith(url)) {
    console.log('No private network interface; skipped phone QR');
    await a.close();
    return;
  }
  await shot(a, 'lan');
  const qr = a.locator('.qr .image');
  const rect = await qr.boundingBox();
  const full = await a.screenshot();
  const pixels = await sharp(full)
    .extract({
      left: Math.floor(rect.x),
      top: Math.floor(rect.y),
      width: Math.ceil(rect.width),
      height: Math.ceil(rect.height),
    })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const result = jsQR(new Uint8ClampedArray(pixels.data), pixels.info.width, pixels.info.height);
  assert.equal(result?.data, link, 'camera-readable QR');
  assert.equal((await fetch(link)).status, 200);
  const b = await page(browser, result.data, 360, 740, true);
  await b.locator('[data-do=invite]').tap();
  const join = await until(b, (v) => v.mode === 'live' && v.peers.length === 1, 'QR join');
  assert.equal(join.room, seed.room);
  assert.notEqual(join.self.color, seed.self.color);
  await shot(b, 'lanJoin');
  await chat(b, '冰椰奶');
  await until(a, (v) => v.chat.includes('冰椰奶'), 'cross address');
  console.log('Scanned local QR, joined same room', link);
  await b.close();
  await a.close();
}
async function embedded(browser, url) {
  const box = extract('box');
  const pc = await page(browser, `${url}?preview=1`, 1280, 680, false, { box, unsupported: true });
  assert.equal((await shot(pc, 'toyWeb')).kind, 'box');
  await press(pc, 'solo');
  await until(pc, (v) => v.mode === 'solo', 'Toy despite unsupported mobile APIs');
  await pc.close();
  const pg = await page(browser, `${url}?preview=1&mobile=1`, 360, 640, true, { box });
  await pg.waitForFunction(() => !!window.resizeToy);
  const start = await shot(pg, 'box');
  assert.equal(start.kind, 'box');
  const borders = async () => pg.evaluate(() => {
      const inView = Array.from(
        document.querySelectorAll('.layer:not([hidden]) button, #sheet header, #toolbar button'),
      ).filter((el) => el.offsetWidth && el.offsetHeight);
      const issues = [];
      for (const el of inView) {
        const r = el.getBoundingClientRect();
        const name = el.id || el.dataset.do || el.tagName;
        if (r.left < 0 || r.top < 93.9 || r.right > window.innerWidth || r.bottom > window.innerHeight - 67.9) {
          issues.push(`${name} out of bounds`);
        }
        const checks = el.closest('#title')
          ? [
              [0.5, 0.5],
              [0.5, 0.16],
              [0.5, 0.84],
              [0.1, 0.5],
              [0.9, 0.5],
            ]
          : [[0.5, 0.5]];
        for (const [x, y] of checks) {
          const other = document.elementFromPoint(r.x + r.width * x, r.y + r.height * y);
          if (!other || !el.contains(other)) issues.push(`${name} eclipsed at ${x}/${y}`);
        }
      }
      return issues;
    });
  const problems = { portrait: await borders() };
  for (const [width, height] of [
    [320, 568],
    [375, 667],
    [393, 852],
    [640, 768],
    [820, 1180],
    [540, 540],
    [640, 360],
    [844, 390],
  ]) {
    await pg.setViewportSize({ width, height });
    await pg.waitForTimeout(74);
    problems[`${width}x${height}`] = await borders();
    if (width === 320) await shot(pg, 'boxSmall');
  }
  await pg.setViewportSize({ width: 360, height: 640 });
  await tap(pg, 'part.1');
  problems.palette = await borders();
  await shot(pg, 'boxPaint');
  await tap(pg, 'part.1');
  await press(pg, 'identity');
  assert.equal(await pg.locator('#nick').count(), 0);
  const startLabel = await pg.locator('#birdTag').textContent();
  await press(pg, 'alias');
  assert.notEqual(await pg.locator('#birdTag').textContent(), startLabel);
  await pg.locator('#overlay [data-do="wing.7"]').tap();
  await pg.locator('#overlay [data-do="down.2"]').tap();
  await shot(pg, 'toyFit');
  await press(pg, 'save');
  await pg.locator('#menu').tap();
  await shot(pg, 'boxMenu');
  await press(pg, 'close');
  await pg.setViewportSize({ width: 740, height: 360 });
  await shot(pg, 'boxWide');
  problems.wide = await borders();
  await pg.locator('[data-do=solo]').tap();
  await tap(pg, 'startWalk.0');
  await until(pg, (v) => v.mode === 'solo', 'enter embedded');
  await shot(pg, 'boxWidePlay');
  problems.wideGame = await borders();
  await pg.setViewportSize({ width: 390, height: 844 });
  await shot(pg, 'boxPlay');
  problems.game = await borders();
  await press(pg, 'chat');
  assert.equal((await state(pg)).panel, 'calls');
  await press(pg, 'call.9');
  await until(pg, (v) => v.chat.includes(game.calls[9]), 'solo phrase');
  assert.equal(await pg.locator('input:visible').count(), 0);
  await tap(pg, 'menu');
  await tap(pg, 'leave');
  await tap(pg, 'quit');
  await until(pg, (v) => v.mode === 'title', 'Toy save slots');
  await pg.setViewportSize({ width: 320, height: 568 });
  await tap(pg, 'solo');
  await tap(pg, 'startWalk.1');
  await until(pg, (v) => v.trek?.day === 0 && v.saved === 'done', 'Toy long walk');
  await pg.reload();
  await pg.waitForFunction(() => typeof window.render_game_to_text === 'function');
  problems.afterSave = await borders();
  await shot(pg, 'boxContinue');
  await tap(pg, 'saves');
  assert.equal(await pg.locator('.trailChoices .choice').count(), 2);
  await tap(pg, 'continue.0');
  await until(pg, (v) => v.mode === 'solo' && v.trek?.day === 0, 'Toy long resume');
  await shot(pg, 'boxResumed');
  await pg.setViewportSize({ width: 390, height: 844 });
  await pg.evaluate(async () => {
    await new Promise((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(resolve));
    });
    const holder = window.toy;
    const initial = holder.state;
    let done;
    holder.getContainerState = () => new Promise((resolve) => {
        done = resolve;
      });
    window.dispatchEvent(new Event('resize'));
    await Promise.resolve();
    window.resizeToy({ safeArea: { top: 110, left: 4, right: 6, bottom: 71 } });
    done(initial);
    await new Promise((resolve) => {
      requestAnimationFrame(resolve);
    });
  });
  assert(await pg.locator('#menu').evaluate((el) => el.getBoundingClientRect().y >= 110));
  console.log('safe area', problems);
  await pg.close();
  assert.deepEqual(Object.values(problems).flat(), []);
}

async function fieldTrip(browser, url) {
  const pg = await page(browser, url, 1240, 720);
  const {
    pt,
    court: { x, z },
  } = game;
  const view = async (name) => {
    if (args.includes('frames')) {
      await shot(pg, name);
    }
  };
  await press(pg, 'solo');
  await until(pg, (v) => v.mode === 'solo', 'fresh fruit');
  await trail(pg, pt(1, 32), 0.06, 0.175);
  await view('fieldFork');
  await trail(pg, pt(x, 37.22), 0, 0.19);
  await view('fruits');
  await trail(pg, pt(x, 43.4), 0, 0.55);
  await view('games');
  await trail(pg, pt(x - 2.71, z), Math.PI / 2, 0.32);
  const setup = await state(pg);
  assert.equal(setup.nearby?.kind, 'kick', JSON.stringify(setup));
  await view('kick');
  const flight = await command(pg, 'e', 300);
  assert(flight.fruit.x > x && flight.fruit.vx > 0, 'first shot moving toward the right goal');
  await view('strike');
  // A standing kick crosses the goal on tick 59. Optional screenshots
  // must not be responsible for advancing the last four physics ticks.
  let v = await advance(pg, 900);
  assert.equal(v.fruit.gate, 1);
  assert.deepEqual(v.fruit.tally, [1, 0]);
  await view('score');
  v = await advance(pg, 4910);
  assert(v.fruit.gate === -1);
  await trail(pg, pt(x, z - 3.62), 0, 0.561);
  await trail(pg, pt(x + 2.71, z), -Math.PI / 2, 0.25);
  v = await command(pg, 'e', 1410);
  assert.equal(v.fruit.gate, 0);
  assert.equal(v.earned, 64, JSON.stringify(v.fruit));
  assert.deepEqual(v.fruit.tally, [1, 1]);
  await view('scoreTwo');
  await trail(pg, pt(x, z + 5.74), 0, 0.36);
  await view('squeezed');
  v = await at(pg, game.prizes[6], 'carry', 0, 0.29);
  assert.equal(v.self.holding?.n, 6);
  assert.equal(v.self.holding.item, 'snout');
  v = await at(pg, game.baskets[0], 'basket');
  assert.equal(v.shipped, 64);
  await pg.close();
  console.log('Two scores from different sides, got and shipped the seventh snout.');
}
async function rally(browser, url) {
  const a = await page(browser, url, 1210, 690);
  await press(a, 'host');
  const start = await until(a, (v) => v.mode === 'live', 'host');
  await press(a, 'close');
  const b = await page(browser, `${url}?room=${start.room}`, 390, 844, true);
  await b.locator('[data-do=invite]').tap();
  await until(b, (v) => v.mode === 'live', 'visitor');
  const {
    pt,
    court: { x, z },
  } = game;
  const hostSpot = () => walkLive(a, pt(x - 2.61, z), Math.PI / 2, 0.295);
  const ballReady = (v) => v.fruit.gate < 0 && v.fruit.y < 0.08 && Math.abs(v.fruit.vy) < 0.05;
  await Promise.all([hostSpot(), walkLive(b, pt(x + 6.21, z - 6.72), -Math.PI / 2, 0.3)]);
  await walkLive(b, pt(x + 6.21, z + 5.6), -Math.PI / 2, 0.3);
  assert.equal((await state(a)).nearby?.kind, 'kick');
  await a.keyboard.press('e');
  const goal = await until(b, (v) => v.fruit.tally[0] === 1, 'all-sugar net conceded, visitor saw less sugar score');
  assert.equal(goal.earned, 0);
  assert.equal(goal.fruit.gate, 1);
  assert.deepEqual(goal.fruit.tally, [1, 0]);
  await Promise.all([walkLive(a, pt(x - 6.83, z + 5.4), 2.1, 0.39), walkLive(b, pt(x + 2.51, z), -Math.PI / 2, 0.26)]);
  await until(b, ballReady, 'reset after goal');
  if (args.includes('frames')) {
    await shot(b, 'defend');
  }
  await b.locator('#use').tap();
  const reward = await until(a, (v) => v.earned === 64, 'visitor scored, host saw it');
  assert.deepEqual(reward.fruit.tally, [1, 1]);
  assert.equal(reward.drops.length, 1);
  await until(b, (v) => v.drops.length === 1, 'single reward');
  assert.deepEqual((await state(b)).drops, reward.drops);
  await Promise.all([hostSpot(), walkLive(b, pt(x + 6.21, z), -Math.PI / 2, 0.31)]);
  await until(a, ballReady, 'next kick-off');
  await a.keyboard.press('e');
  await until(b, (v) => v.fruit.last === v.self.id && v.fruit.vx < 0, 'rebounded off teammate');
  const rebound = await until(a, (v) => v.fruit.last === v.peers[0].id && v.fruit.vx < 0, 'host saw same deflection');
  assert.equal(rebound.self.holding?.item, 'flare');
  console.log('Returned by a player on the other device', rebound.fruit);
  await b.close();
  await a.close();
}

async function toyRooms(browser, url, http, box) {
  const tls = await proxy(box, http);
  const opts = { box, localTLS: true };
  try {
    const link = `${process.env.SUMMIT_TOY_ORIGIN}/`;
    if (args.includes('toyTilt')) await touchTilt(browser, link, opts);
    const a = await page(browser, link, 1280, 720, false, opts);
    await tap(a, 'host');
    await shot(a, 'toyRoutes');
    await tap(a, 'startTeam.0');
    const host = await until(a, (x) => x.mode === 'live' && x.panel === 'team', 'Toy captain');
    assert.equal(host.kind, 'box-rooms');
    assert.equal(await a.locator('#inviteLink, .image, #ip, input:visible').count(), 0);
    assert.equal(await a.locator('.roomTicket strong').textContent(), host.room);
    await shot(a, 'toyTeam');
    await press(a, 'close');
    const b = await page(browser, link, 375, 667, true, opts);
    await press(b, 'identity');
    await press(b, 'wing.3');
    await press(b, 'down.5');
    await press(b, 'save');
    await press(b, 'join');
    assert.equal(await b.locator('input:visible').count(), 0);
    await press(b, 'digit.0');
    await press(b, 'erase');
    assert.equal(await b.locator('#digits').textContent(), '······');
    for (const n of host.room) {
      await b.locator(`[data-do="digit.${n}"]`).tap();
    }
    assert.equal(await b.locator('#digits').textContent(), host.room);
    await shot(b, 'toyPad');
    await b.locator('#enterCode button[type=submit]').tap();
    const visitor = await until(b, (x) => x.mode === 'live' && !x.leader, 'Toy visitor');
    assert.equal(visitor.room, host.room);
    assert.notEqual(visitor.self.name, host.self.name);
    await until(a, (x) => x.peers[0]?.down === 5 && x.peers[0].wing === 3, 'matching feathers');
    await admission(url, host.room, game);
    await b.locator('#chatBtn').tap();
    assert.equal((await state(b)).panel, 'calls');
    assert.equal(await b.locator('input:visible').count(), 0);
    await shot(b, 'toyCalls');
    await b.locator('[data-do="call.12"]').tap();
    await until(a, (x) => x.chat.includes(game.calls[12]), 'local message');
    await a.keyboard.press('r');
    await until(b, (x) => x.signal, 'flare');
    await a.keyboard.press('q');
    await until(b, (x) => x.drops.length === 1, 'only one item in hand');
    await straight(a, 'd', (x) => x.self.x > 4.15);
    await straight(a, 'w', (x) => x.self.z > 8.38);
    await a.keyboard.press('e');
    await until(a, (x) => x.self.holding?.item === 'horn', 'Toy horn');
    await a.keyboard.press('r');
    assert.equal((await state(a)).panel, 'shout');
    await press(a, 'call.3');
    await until(b, (x) => x.horn === game.calls[3], 'Toy broadcast');
    await shot(b, 'toyHear');
    await a.keyboard.press('Tab');
    await press(a, 'quiet');
    await b.locator('#chatBtn').waitFor({ state: 'hidden' });
    await b.close();
    await a.close();
    console.log(
      'Exported Toy build: WSS, six digits, preset names, short calls, origin and room isolation, horn and flare passed.',
    );
  } finally {
    tls.close();
  }
}

// Test the real client and server with in-order WebSocket frames. Delay
// both directions and drop a connection after a hand-off during a jog.
async function switchingNetworks(browser, url) {
  let disconnect;
  let sessions = 0;
  const radio = {
    connect(socket) {
      sessions++;
      const upstream = socket.connectToServer();
      const pending = new Set();
      function schedule(target) {
        let nextFrameAt = 0;
        let seq = 0;
        return (data) => {
          const now = Date.now();
          nextFrameAt = Math.max(nextFrameAt + 1, now + [95, 126, 83, 107, 155][seq++ % 5]);
          const timer = setTimeout(() => {
            pending.delete(timer);
            target.send(data);
          }, nextFrameAt - now);
          pending.add(timer);
        };
      }
      upstream.onMessage(schedule(socket));
      socket.onMessage(schedule(upstream));
      disconnect = async () => {
        for (const id of pending) {
          clearTimeout(id);
        }
        await Promise.all([socket.close({ code: 4000 }), upstream.close({ code: 4000 })]);
      };
    },
  };
  const a = await page(browser, url, 1280, 720);
  await press(a, 'host');
  const host = await until(a, (x) => x.mode === 'live' && x.panel === 'team', 'roam host');
  await press(a, 'close');
  const b = await page(browser, `${url}?room=${host.room}`, 375, 812, true, { radio });
  await press(b, 'part.1');
  await b.locator('#paint [data-do="wing.5"]').tap();
  await press(b, 'part.2');
  await b.locator('#paint [data-do="down.2"]').tap();
  await press(b, 'invite');
  const initial = await until(b, (v) => v.mode === 'live' && v.ping > 140, 'slow network');
  const { id } = initial.self;
  await until(a, (v) => v.peers[0]?.id === id && v.peers[0].wing === 5, 'entered room');
  await a.keyboard.press('x');
  await until(b, (v) => v.self.holding?.item === 'flare', 'received first tool');
  await b.keyboard.down('w');
  await until(b, (v) => v.self.z > 6, 'moved with lag');
  await disconnect();
  await b.keyboard.up('w');
  await until(b, (v) => v.mode === 'offline', 'interrupted connection');
  const away = await until(a, (v) => v.peers[0] && !v.peers[0].here, 'reserved disconnected seat');
  assert.equal(away.peers[0].holding.item, 'flare');
  assert.equal(away.drops.length, 0);
  await shot(b, 'interrupted');
  const restored = await until(b, (v) => v.mode === 'live' && v.self.here, 'restored connection', 8000);
  assert.equal(sessions, 2);
  assert.equal(restored.self.id, id);
  assert.equal(restored.room, host.room);
  assert.equal(restored.self.holding?.item, 'flare');
  assert.equal(restored.self.down, 2);
  assert.equal(restored.self.wing, 5);
  assert(Math.abs(restored.self.z - away.peers[0].z) < 0.5);
  await until(a, (v) => v.peers.length === 1 && v.peers[0].here, 'single live guest');
  await b.locator('#throw').tap();
  await until(
    a,
    (v) => v.drops.length === 1 && v.drops[0][0] === 'flare' && !v.peers[0].holding,
    'one tool after reconnect',
  );
  await b.keyboard.press('Enter');
  await press(b, 'quick');
  await press(b, 'call.17');
  await until(a, (v) => v.chat.includes(game.calls[17]), 'post-recovery message');
  console.log('Restored the same seat, cosmetics, tool and communication after dropout.', initial.ping, 'ms RTT');
  await b.close();
  await a.close();
}

// Desktop camera lifecycle in a browser-only Pointer Lock simulation. Do not
// let Chrome acquire the user's OS pointer, even in a hidden/headless test.
async function mouseLook(browser, url) {
  const pg = await page(browser, url, 1280, 720);
  const key = (k) => pg.keyboard.press(k);
  const status = (m) => until(pg, (s) => s.mouse === m, `mouse mode ${m}`);
  const look = (x, y) => pg.evaluate(([dx, dy]) => window.simulateLook(dx, dy), [x, y]);
  const aimed = async (dir = 1) => {
    const from = await state(pg);
    await look(81, 38);
    const to = await state(pg);
    assert(to.yaw > from.yaw + 0.14, JSON.stringify([from.mouse, to.mouse, from.yaw, to.yaw]));
    assert(dir * (to.pitch - from.pitch) > 0.051);
    return to;
  };
  const frozen = async () => {
    const before = await state(pg);
    await look(-64, -24);
    const after = await state(pg);
    assert.equal(after.yaw, before.yaw);
    assert.equal(after.pitch, before.pitch);
  };
  assert.equal(await pg.evaluate(() => window.locks), 0);
  await press(pg, 'solo');
  await status('locked');
  await aimed();
  const v = await state(pg);
  await pg.evaluate(() => document
      .querySelector('#landscape')
      .dispatchEvent(new MouseEvent('mousemove', { movementX: 1700, movementY: 30, bubbles: true })),);
  assert.equal((await state(pg)).yaw, v.yaw);
  assert.equal((await state(pg)).pitch, v.pitch);
  await pg.keyboard.down('Alt');
  await status('alt');
  await frozen();
  await pg.keyboard.up('Alt');
  await status('locked');
  await aimed();
  await key('Enter');
  assert((await status('free')).typing);
  await frozen();
  await pg.locator('#say').fill('这边走！');
  await key('Enter');
  await status('locked');
  await pg.evaluate(() => document.exitPointerLock());
  assert.equal((await status('free')).panel, 'menu');
  await frozen();
  await press(pg, 'close');
  await status('locked');
  await key('p');
  assert.equal((await status('free')).panel, 'photo');
  await frozen();
  await key('Escape');
  await status('locked');
  await key('m');
  await status('free');
  await press(pg, 'gear');
  await press(pg, 'invert');
  await press(pg, 'close');
  await status('locked');
  await aimed(-1);
  await pg.evaluate(() => window.dispatchEvent(new Event('blur')));
  await status('free');
  await frozen();
  await pg.evaluate(() => window.dispatchEvent(new Event('focus')));
  await until(pg, (s) => s.mouse === 'locked' || s.mouse === 'hover', 'focus restores relative look');
  await aimed(-1);
  await key('Escape');
  await status('free');
  await press(pg, 'gear');
  await press(pg, 'freeLook');
  await press(pg, 'close');
  await status('drag');
  await frozen();
  const beforeDrag = (await state(pg)).yaw;
  await pg.evaluate(() => {
    const c = document.querySelector('#landscape');
    for (const [type, x] of [
      ['pointerdown', 500],
      ['pointermove', 560],
      ['pointerup', 560],
    ]) {
      c.dispatchEvent(
        new PointerEvent(type, { bubbles: true, pointerId: 111, pointerType: 'mouse', clientX: x, clientY: 380 }),
      );
    }
  });
  const last = await state(pg);
  assert(last.mouse === 'drag' && last.yaw > beforeDrag + 0.12);
  await pg.reload();
  await pg.waitForFunction(() => !!window.render_game_to_text);
  await press(pg, 'solo');
  await status('drag');
  await pg.close();
  for (const mode of ['denied', 'unsupported', 'delayed']) {
    const q = await page(browser, url, 1220, 740, false, { init: () => {} });
    await q.evaluate((m) => {
      window.lockMode = m;
    }, mode);
    await press(q, 'solo');
    if (mode === 'delayed') {
      await q.keyboard.press('m');
      await q.evaluate(() => window.grantLock());
      await until(q, (s) => s.mouse === 'free' && s.panel === 'menu', 'late pointer grant released');
      assert(await q.evaluate(() => !document.pointerLockElement));
    } else {
      const old = await until(q, (s) => s.mouse === (mode === 'unsupported' ? 'locked' : 'hover'), 'pointer fallback');
      await q.evaluate(() => window.simulateLook(101, 0));
      assert((await state(q)).yaw > old.yaw + 0.2);
      if (mode === 'denied') {
        await q.evaluate(() => {
          window.lockMode = 'grant';
        });
        await q
          .locator('#landscape')
          .dispatchEvent('pointerdown', { pointerId: 3, pointerType: 'mouse', bubbles: true });
        await until(q, (s) => s.mouse === 'locked', 'recapture on canvas click');
      }
      assert.equal(await q.evaluate(() => window.locks), 2);
    }
    await q.close();
  }
  const phonePage = await page(browser, url, 390, 844, true);
  await phonePage.locator('[data-do=solo]').tap();
  await phonePage.locator('[data-do="startWalk.0"]').tap();
  await until(phonePage, (s) => s.mode === 'solo', 'touch solo');
  assert.equal(await phonePage.evaluate(() => window.locks), 0);
  await phonePage.close();
  console.log(
    'Free look: no-button motion, Alt, chat, Escape, photo, blur/focus, late lock, raw fallback, retry, drag preference and touch isolation OK.',
  );
}

// Pose the actual rig, mesh, daylight and sunset shaders in a disposable
// test-only contact sheet. The fixture never ships or enables a cheat menu.
async function faceViews(browser, url) {
  const bundle = esbuild.buildSync({
    stdin: {
      resolveDir: __dirname,
      contents: `
      import * as T from 'three';
      import {miJing} from './whale';
      import {uniforms,pigment} from './paint';
      const scene=new T.Scene(), u=uniforms(), m=pigment(u);
      const rig=miJing(scene,m,u);
      const view=new T.WebGLRenderer({antialias:true,stencil:false});
      const W=412,H=362;
      view.setSize(W*4,H*2);
      view.setClearColor(0xb2deef);
      document.body.appendChild(view.domElement);
      const camera=new T.PerspectiveCamera(24,W/H,.5,95);
      const angles=[[0,0],[38,12],[57,24],[89,3],[0,0],[-37,-9],[-58,28],[-79,16]];
      angles.forEach(([yaw,pitch],i)=>{
        const a=yaw*Math.PI/180,b=pitch*Math.PI/180;
        const x=-Math.sin(a),z=-Math.cos(a),centre=-6.45;
        const d=i%4===3?36:30;
        camera.position.set(x*d*Math.cos(b),1.65+d*Math.sin(b),centre+z*d*Math.cos(b));
        camera.lookAt(0,1.65,centre);
        rig.pose(0,0,0,0,(i===4||i===5||i===7)?2.7:1.5);
        u.dusk.value=i===2||i===5||i===6?1:0;
        view.setClearColor(u.dusk.value?0xffd5b5:0xb8e3fa);
        view.setViewport(i%4*W,i<4?H:0,W,H);
        view.setScissor(i%4*W,i<4?H:0,W,H);
        view.setScissorTest(true);
        view.render(scene,camera);
      });
      window.render_game_to_text=()=>JSON.stringify({mode:'expressions',angles,screen:{width:W*4,height:H*2,triangles:view.info.render.triangles,instancing:false}});
    `,
    },
    write: false,
    platform: 'browser',
    bundle: true,
  }).outputFiles[0].text;
  const pg = await page(browser, `${url}?angles=1`, 1648, 724, false, { fixture: bundle });
  const info = await shot(pg, 'faces');
  assert(info.screen.triangles > 5000 && info.angles.length === 8);
  await pg.close();
}

// Test-only checkpoints are installed in a disposable browser's own storage.
// No fixture, warp cheat or inspector is shipped to players.
async function openTrailSave(pg, day, where, angle = 0, setup = undefined) {
  const { p, t } = day === -1 ? { p: game.hiker('test', 0, 0), t: game.expedition(17999) } : startTrek(day, 17999);
  t.elapsed = 300;
  const stop = typeof where === 'number' ? game.pathAt(day, where) : where;
  p.body = game.avatar(stop);
  p.body.facing = angle;
  if (setup) setup(t, p);
  const save = game.checkpoint(t, p);
  await pg.evaluate(
    ({ value, index }) => {
      const id = Date.now().toString(16).padStart(48, 'a');
      const key = 'summit.hikes.1';
      const b = {
        id,
        day: index,
        zone: '测试落脚点',
        time: Date.now(),
        marks: 0,
        elapsed: value.t.elapsed,
        remote: false,
      };
      localStorage.setItem(key, JSON.stringify([b]));
      localStorage.setItem(`${key}.${id}`, JSON.stringify(value));
    },
    { value: save, index: day },
  );
  if ((await state(pg)).mode === 'solo') {
    await tap(pg, 'menu');
    await tap(pg, 'leave');
    await tap(pg, 'quit');
  } else {
    await pg.reload();
    await pg.waitForFunction(() => typeof window.render_game_to_text === 'function');
  }
  await tap(pg, 'saves');
  const code = await pg
    .locator('.trailChoices .choice')
    .filter({ hasText: '测试落脚点' })
    .first()
    .getAttribute('data-do');
  await tap(pg, code);
  const landed = await until(pg, (v) => v.mode === 'solo' && (v.trek?.day ?? -1) === day, 'test waypoint');
  assert(game.distance(landed.self, stop) < 4, 'waypoint mismatch');
  return landed;
}
async function longViews(browser, url) {
  const narrow = args.includes('handheld');
  const pg = await page(browser, url, ...(narrow ? [390, 844, true] : [1440, 820, false]));
  const prefix = narrow ? 'phone' : 'wild';
  const include = (n) => !args.includes('only') || args.includes(prefix + n);
  for (let day = 0; day < 6; day++) {
    for (const [d, name] of [
      [0, `Start${day}`],
      [621, `Walk${day}`],
      [2631, `Bend${day}`],
    ]) {
      if (!include(name)) continue;
      const v = await openTrailSave(pg, day, d, game.bearing(game.pathAt(day, d), game.pathAt(day, d + 16)));
      assert.equal(v.saved, 'done');
      await shot(pg, prefix + name);
    }
    for (const q of game.devices[day]) {
      if (q.area >= 0 || !q.item || (q.item === 'radio' && q !== game.devices[day].find((o) => o.item === 'radio'))) continue;
      const name = `${q.item}Stump${day}`;
      if (!include(name)) continue;
      const d = q.z - game.origin(day);
      const side = Math.abs(q.x - game.center(day, d)) > 20;
      const from = game.pathAt(day, d - 7, side ? game.split(day, d - 7) : 0);
      assert(game.free(from.x, from.z));
      await openTrailSave(pg, day, from, game.bearing(from, q));
      await shot(pg, prefix + name);
      await openTrailSave(pg, day, { x: q.x, z: q.z }, 0);
      await pg.keyboard.press('e');
      await until(pg, (v) => v.self.holding?.item === q.item, `pick up ${name}`);
    }
    for (const site of game.clearings[day]) {
      const name = site.kind + day;
      if (!include(name)) continue;
      const z0 = {
        nest: -23,
        sun: -34,
        herd: -37,
        fire: -28,
        picnic: -21,
        pitch: -18,
        flight: -27,
        flow: -17,
        choir: -22,
      }[site.kind];
      await openTrailSave(pg, day, { x: site.x, z: site.z + z0 });
      await shot(pg, prefix + name);
    }
    if (include(`Rest${day}`)) {
      const end = game.camps[day];
      await openTrailSave(pg, day, { x: end.x, z: end.z - 11 }, 0, (t) => {
        t.trek.marks = 5;
        t.trek.docked = true;
      });
      await shot(pg, `${prefix}Rest${day}`);
    }
  }
  await pg.close();
}

async function across(browser, url) {
  const pg = await page(browser, url, 1280, 738);
  await shot(pg, 'trekTitle');
  await tap(pg, 'solo');
  await shot(pg, 'choosePath');
  await tap(pg, 'startWalk.1');
  const v = await until(pg, (o) => o.mode === 'solo' && o.trek?.day === 0, 'new trip');
  assert.equal(v.saved, 'done');
  assert.equal(v.self.holding, null);
  await shot(pg, 'departure');
  const point = game.clearings[0][0];
  const list = game.devices[0].filter((q) => q.area === 0);
  await trail(pg, game.pathAt(0, point.d - 34));
  await shot(pg, 'approach');
  const cradles = game.mechanics[0][0];
  for (const j of [1, 0]) {
    const take = list.find((q) => q.item === 'egg' && q.slot === j);
    const a = await at(pg, take, 'wild', game.bearing(take, cradles[j]));
    assert.equal(a.self.holding?.item, 'egg');
    if (j === 1) {
      await shot(pg, 'eggInHand');
      await tap(pg, 'menu');
      await tap(pg, 'checkpoint');
      await pg.reload();
      await pg.waitForFunction(() => typeof window.render_game_to_text === 'function');
      await shot(pg, 'hasHistory');
      await tap(pg, 'saves');
      await shot(pg, 'historyList');
      await tap(pg, 'continue.0');
      const r = await until(pg, (o) => o.self?.holding?.item === 'egg', 'restore in hand');
      assert(game.distance(r.self, a.self) < 0.6);
      assert.equal(r.self.holding.n, 1);
      const other = list.find((q) => q.item === 'egg' && q.slot === 0);
      const pending = await trail(pg, other);
      assert.equal(pending.nearby?.offered, 'egg');
      assert(await pg.locator('#use.occupied').isVisible());
      const blocked = await command(pg);
      assert.equal(blocked.self.holding.n, 1);
      assert(!blocked.toast);
      assert(await pg.locator('#carrying.need-space #throw').isVisible());
      await shot(pg, 'secondEgg');
    }
    await at(pg, cradles[j], 'wild', 0, 0.526);
  }
  await advance(pg, 1500);
  const w = await state(pg);
  assert.equal(w.trek.marks, 1);
  await trail(pg, { x: point.x, z: point.z - 6 }, 0, 0.431);
  await shot(pg, 'homeAgain');
  const got = await at(pg, game.hub(0, 0), 'carry');
  assert.equal(got.self.holding?.item, 'snout');
  await tap(pg, 'menu');
  await tap(pg, 'book');
  await shot(pg, 'fieldBook');
  await tap(pg, 'close');
  const c = game.camps[0];
  await openTrailSave(pg, 0, { x: c.x, z: c.z - 3.9 }, 0, (t, p) => {
    t.trek.marks = 6;
    t.trek.found = 255;
    p.hand = game.held('snout', 8, 1);
  });
  const dock = await command(pg);
  assert(dock.trek.docked && !dock.self.holding);
  await command(pg);
  await until(pg, (o) => o.panel === 'campfire', 'camp menu');
  await shot(pg, 'campfire');
  await tap(pg, 'depart');
  await until(pg, (o) => o.trek?.day === 1 && !o.panel, 'next ridge');
  await shot(pg, 'redwoods');
  await pg.reload();
  await pg.waitForFunction(() => typeof window.render_game_to_text === 'function');
  await tap(pg, 'saves');
  await tap(pg, 'continue.0');
  const next = await until(pg, (o) => o.trek?.day === 1, 'restore a new leg');
  assert.deepEqual(next.trek.previous, [6]);
  assert(!next.toast);
  await pg.close();
  console.log('Real solo path through first nest, reload with egg in hand and resume over camp boundary passed.');
}

async function crewCheck(browser, url) {
  const a = await page(browser, url, 1280, 780);
  await tap(a, 'host');
  const open = args.includes('wide');
  await tap(a, open ? 'startTeam.2' : 'startTeam.1');
  const v = await until(a, (o) => o.leader && o.saved === 'done' && o.panel === 'team', 'live long leader');
  await shot(a, 'teamInvite');
  const b = await page(browser, url, 390, 844, true);
  await tap(b, 'join');
  await b.locator('input#code').fill(v.room);
  await b.locator('form#enterCode button').click();
  const guest = await until(b, (o) => !o.leader && o.trek?.day === (open ? 7 : 0), 'joined by code');
  await until(a, (o) => o.peers.length === 1, 'in party');
  await tap(a, `member.${guest.self.id}`);
  if (open) {
    assert.equal(await a.locator('.assignments,.survey,[data-do^="job."]').count(), 0);
    assert.equal(await b.locator('#myJob').isVisible(), false);
    await shot(a, 'openMember');
  } else {
    await shot(a, 'assignJob');
    await tap(a, `job.1.${guest.self.id}`);
    await until(b, (o) => o.self.job === 1, 'job');
    await shot(b, 'phoneDuty');
  }
  for (const width of [375, 360, 320, 390]) {
    await b.setViewportSize({ width, height: 844 });
    const gap = await b.evaluate(
      () => document.querySelector('#toolbar').getBoundingClientRect().left -
        document.querySelector('#party').getBoundingClientRect().right,
    );
    assert(gap >= 3, `top bar overlap ${width} gap ${gap}`);
    if (width === 320) await shot(b, 'tinyDuty');
  }
  if (!open) {
    await b.locator('#myJob').tap();
    await shot(b, 'phonePlan');
    await tap(b, `job.3.${guest.self.id}`);
    await until(a, (o) => o.peers[0].job === 3, 'switch job');
  }
  await tap(a, 'close');
  await tap(b, 'follow');
  await a.keyboard.down('w');
  await a.waitForTimeout(4433);
  await a.keyboard.up('w');
  const moved = await until(b, (o) => o.self.distance > 7, 'long follow');
  assert(!moved.saved);
  await shot(a, 'walkDuo');
  await tap(a, 'menu');
  await tap(a, 'checkpoint');
  await until(a, (o) => o.saved === 'done', 'written');
  assert.match(await a.locator('.saveLine').innerText(), /\d\d:\d\d:\d\d/);
  await shot(a, 'stored');
  const original = await state(a);
  await tap(a, 'leave');
  await tap(a, 'quit');
  await until(b, (o) => o.leader && o.saved === 'done', 'next host independent save');
  await until(a, (o) => o.mode === 'title', 'returned');
  await tap(a, 'saves');
  await tap(a, 'continue.0');
  const reload = await until(a, (o) => o.mode === 'live' && o.room !== v.room, 'new journey');
  assert.equal(reload.trek.day, open ? 7 : 0);
  assert(game.distance(original.self, reload.self) < 0.81);
  assert(!reload.peers.length && reload.self.holding.item === 'flare');
  await tap(a, 'close');
  await tap(a, 'menu');
  await tap(a, 'leave');
  await tap(a, 'quit');
  await tap(b, 'menu');
  await tap(b, 'leave');
  await tap(b, 'quit');
  await a.close();
  await b.close();
  console.log(
    open
      ? 'Open island: number join, no assignment UI, follow, host change and room restore passed.'
      : 'Long trip: number join, job assignment, reclaim, group follow, leader copy and new room restore passed.',
  );
}

async function drift(browser, url) {
  const pg = await page(browser, url, 1330, 750);
  const at0 = game.ports[2][0];
  await openTrailSave(pg, 2, { x: at0.x - 4.2, z: at0.z - 17 }, 0.286, (t, p) => {
    p.hand = game.held('snout', 7, 1);
  });
  await shot(pg, 'raft');
  const v = await at(pg, at0, 'wild', 0, 0.444);
  assert.equal(v.self.ride, 5);
  await shot(pg, 'board');
  await advance(pg, 17700);
  const ride = await shot(pg, 'windLeaf');
  assert(ride.self.ride === 5 && ride.self.y > 13);
  await pg.keyboard.down('Space');
  const flying = await advance(pg, 1250);
  await shot(pg, 'offLeaf');
  assert(flying.self.gliding && !flying.self.ride && flying.self.holding?.item === 'snout');
  await pg.keyboard.up('Space');
  await pg.close();
  console.log('Leaf raft, departure, glide with carried whistle passed.');
}

async function spurs(browser, url) {
  const touch = args.includes('handheld');
  const pg = await page(browser, url, ...(touch ? [840, 390, true] : [1336, 750, false]));
  const prefix = touch ? 'touch' : '';
  for (const [day, d, name, side, dt] of [
    [1, 882, 'oldTimber', 0, 0],
    [1, 696, 'redCaps', 5.4, 0],
    [1, 709, 'capJump', 5.4, 2306],
    [3, 669, 'takeWing', -6.5, 0],
    [3, 682, 'seedFlight', -6.5, 3148],
    [4, 911, 'geodes', 5.89, 0],
    [4, 924, 'geodeGlow', 5.89, 173],
    [5, 614, 'glacier', 0, 0],
    [5, 2058, 'iceRide', -7, 1036],
    [5, 2150, 'frost', -7, 0],
  ]) {
    if (args.includes('only') && !args.includes(prefix + name)) continue;
    const to = (n) => (day === 5 && n > 627 ? { x: game.iceLine(n), z: game.origin(day) + n } : game.pathAt(day, n, side));
    const q = to(d);
    await openTrailSave(pg, day, q, game.bearing(q, to(d + 19)), (t, p) => {
      p.hand = game.held('snout', 7, 2);
    });
    if (dt) {
      await pg.keyboard.down('w');
      if (day === 3) {
        await advance(pg, 470);
        await pg.keyboard.down('Space');
      }
      const v = await advance(pg, dt);
      assert.equal(v.self.holding.item, 'snout');
      if (day === 1 || day === 3) assert(v.self.air, JSON.stringify(v.self));
      if (day === 3) assert(v.self.gliding);
    }
    await shot(pg, prefix + name);
    if (dt) {
      await pg.keyboard.up('w');
      if (day === 3) await pg.keyboard.up('Space');
    }
  }
  await pg.close();
}

async function assignParty(browser, url) {
  assert.equal(new URL(url).hostname, '127.0.0.1');
  const pg = await page(browser, url, 1260, 800);
  await tap(pg, 'host');
  await tap(pg, 'startTeam.1');
  const host = await until(pg, (v) => v.mode === 'live' && v.panel === 'team', 'long host');
  const team = await createParty(url, host.room, 31, true);
  try {
    await until(pg, (v) => v.peers.length === 31, '31 companions');
    team[3].act('job', 3, team[3].id);
    await until(pg, (v) => v.peers.find((q) => q.id === team[3].id)?.job === 3, 'courier claimed');
    assert.match(await pg.locator('[data-do="split"]').innerText(), /30/);
    await pg.locator('[data-do="split"]').scrollIntoViewIfNeeded();
    await shot(pg, 'divide');
    await tap(pg, 'split');
    const v = await until(pg, (s) => s.peers.every((q) => q.job >= 0), 'split assignments');
    assert.equal(v.self.job, -1);
    assert.deepEqual(
      [0, 1, 2, 3].map((n) => v.peers.filter((q) => q.job === n).length),
      [10, 10, 10, 1],
    );
    assert.equal(v.peers.find((q) => q.id === team[3].id).job, 3);
    assert.equal(await pg.locator('[data-do="split"]').count(), 0);
    await pg.locator('#roster .itinerary').scrollIntoViewIfNeeded();
    await shot(pg, 'groups');
    team[1].act('job', -1, team[1].id);
    await until(pg, (s) => s.peers.find((q) => q.id === team[1].id).job === -1, 'free walk');
    assert.match(await pg.locator('[data-do="split"]').innerText(), / 1 /);
    console.log('Full room assigned in one tap, 10/10/10, volunteer courier retained, voluntary withdrawal confirmed.');
  } finally {
    for (const p of team) p.close();
    await pg.close();
  }
}
async function followRiver(browser, url) {
  assert.equal(new URL(url).hostname, '127.0.0.1');
  const { t, p } = startTrek(7, 17999);
  const drop = game.riverAt(game.seaSpring + 11);
  p.body = game.avatar(drop);
  p.body.facing = Math.atan2(drop.dx, drop.dz);
  t.elapsed = 52;
  const resume = randomBytes(24).toString('hex');
  const file = createHash('sha256').update(`web/${resume}`).digest('hex');
  fs.mkdirSync(process.env.SUMMIT_SAVES, { recursive: true });
  fs.writeFileSync(path.join(process.env.SUMMIT_SAVES, `${file}.json`), JSON.stringify(game.checkpoint(t, p)));
  const leader = await new Peer(url, '', 0, null, false, { resume }).ready();
  const spectator = await new Peer(url, leader.code, 1).ready();
  try {
    const pg = await page(browser, `${url}?room=${leader.code}`, 390, 844, true);
    await pg.locator('[data-do=invite]').tap();
    await until(pg, (v) => v.mode === 'live' && v.trek?.day === 7, 'joined by the shell');
    await tap(pg, 'follow');
    await until(pg, (v) => v.following, 'opted in');
    const inputs = async () => {
      for (let i = 0; i < 58; i++) {
        leader.move(0, 0, 5, i === 0);
        await pg.waitForTimeout(85);
      }
    };
    const follow = async () => {
      await until(pg, (v) => v.following && v.self.gliding && v.self.distance > 16, 'jumped in behind leader');
      await shot(pg, 'm-river-together');
      await pg.locator('#jump').tap();
      await until(pg, (v) => !v.following && !v.self.air && !v.self.gliding, 'manual landing');
    };
    await Promise.all([inputs(), follow()]);
    assert(!spectator.pos.fly && spectator.pos.travel < 1);
    assert(leader.pos.fly);
    await pg.close();
    console.log('Opted-in guest follows into the channel, bystander stays put, touch jump leaves independently.');
  } finally {
    spectator.close();
    leader.close();
  }
}
async function boardTogether(browser, url) {
  // Seed an isolated local server at the landing; never a live service.
  assert.equal(new URL(url).hostname, '127.0.0.1');
  const { t, p } = startTrek(2, 428158);
  const [where] = game.ports[2];
  p.body = game.avatar(where);
  const resume = randomBytes(24).toString('hex');
  const file = `${createHash('sha256').update(`web/${resume}`).digest('hex')}.json`;
  fs.mkdirSync(process.env.SUMMIT_SAVES, { recursive: true });
  fs.writeFileSync(path.join(process.env.SUMMIT_SAVES, file), JSON.stringify(game.checkpoint(t, p)));
  const leader = await new Peer(url, '', 0, null, false, { resume }).ready();
  try {
    const guest = await page(browser, `${url}?room=${leader.code}`, 840, 390, true);
    await guest.locator('[data-do=invite]').tap();
    await until(guest, (v) => v.mode === 'live' && v.trek?.day === 2, 'joined at the shore');
    await tap(guest, 'follow');
    await until(guest, (v) => v.following, 'following');
    const waiting = await new Peer(url, leader.code, 2).ready();
    const leaf = game.devices[2].find((q) => q.device === 'leaf');
    leader.act('use', leaf.id, 'wild');
    const sailing = await until(guest, (v) => v.self.ride === 5, 'follow onto same wind leaf');
    assert(sailing.following && sailing.self.seat === 1);
    assert(!sailing.toast);
    assert.equal(waiting.pos.ride, 0);
    await shot(guest, 'boardTogether');
    await guest.waitForTimeout(492);
    await guest.locator('#jump').tap();
    await until(guest, (v) => v.self.ride === 0 && !v.following, 'leave the leaf manually');
    waiting.act('exit');
    await guest.close();
    console.log('Auto boarding follows the leader; bystander remains ashore, jump cancels follow.');
  } finally {
    leader.close();
  }
}
async function formats(browser, url) {
  for (const fallback of [false, true]) {
    const pg = await page(
      browser,
      url,
      992,
      670,
      false,
      fallback
        ? {
            init: () => {
              const canPlay = HTMLMediaElement.prototype.canPlayType;
              HTMLMediaElement.prototype.canPlayType = function testType(type) {
                return type.includes('ogg') ? '' : canPlay.call(this, type);
              };
            },
          }
        : {},
    );
    const requests = [];
    pg.on('response', (r) => {
      const u = new URL(r.url());
      if (/\.(ogg|mp3)$/.test(u.pathname)) requests.push([path.basename(u.pathname), r.status(), r.headers()['cache-control']]);
    });
    await tap(pg, 'solo');
    await tap(pg, 'startWalk.1');
    await until(pg, (v) => v.audio?.loaded >= 1, 'coast sound ready');
    await pg.waitForTimeout(511);
    assert(requests.some(([f]) => f.startsWith('shore.')));
    assert(requests.some(([f]) => f.startsWith('oink.')));
    assert(
      requests.every(
        ([f, status, caching]) => status === 200 && caching?.includes('immutable') && f.endsWith(fallback ? '.mp3' : '.ogg'),
      ),
    );
    console.log(
      'Audio received and decoded with destination disconnected',
      requests.map(([name]) => name),
    );
    await pg.close();
  }
}

async function openViews(browser, url) {
  const pg = await page(browser, url, 1280, 780);
  await tap(pg, 'solo');
  await tap(pg, 'startWalk.2');
  await until(pg, (v) => v.trek?.day === 7 && v.saved === 'done', 'open island');
  await shot(pg, 'openStart');
  await pg.keyboard.press('Tab');
  await until(pg, (v) => v.panel === 'camps', 'map');
  await shot(pg, 'openMap');
  await tap(pg, 'close');
  for (const [i, name] of [
    [3, 'Forest'],
    [6, 'Lake'],
    [10, 'Arch'],
    [13, 'Moon'],
    [17, 'Ice'],
  ]) {
    const q = game.sites[i];
    await openTrailSave(pg, 7, { x: q.x, z: q.z - 40 });
    await shot(pg, `open${name}`);
  }
  await openTrailSave(pg, 7, { x: game.peak.x, z: game.peak.z - 16 }, 0, (t) => {
    t.trek.docked = true;
    t.trek.marks = 3;
    t.lit = true;
    t.finish = t.elapsed;
  });
  await shot(pg, 'openWhale');
  await pg.close();
}

async function touchTilt(browser, url, opts = {}) {
  const pg = await page(browser, url, 527, 1080, true, opts);
  const c = await pg.context().newCDPSession(pg);
  const drag = async (right = false, direction = 1) => {
    const v = await state(pg);
    for (const [type, y] of [['touchStart', 515], ['touchMove', 535], ['touchMove', 555], ['touchEnd', 0]]) {
      await c.send('Input.dispatchTouchEvent', { type, touchPoints: y ? [right ? { x: 378 + direction * (y - 515), y: 515 } : { x: 378, y: 515 + direction * (y - 515) }] : [] });
    }
    const p = await state(pg);
    console.log(right ? 'horizontal' : 'vertical', direction, v.pitch, p.pitch, 'yaw', v.yaw, p.yaw);
    return right ? p.yaw - v.yaw : p.pitch - v.pitch;
  };
  await press(pg, 'solo');
  await until(pg, (v) => v.mode === 'solo', 'walk');
  const off = await drag();
  assert((await drag(false, -1)) < 0);
  const horizontal = await drag(true);
  assert((await drag(true, -1)) < 0);
  for (const cmd of ['menu', 'gear', 'invert', 'close']) await pg.locator(`[data-do="${cmd}"]`).first().tap();
  const on = await drag();
  assert(off > 0 && on < 0);
  assert((await drag(false, -1)) > 0);
  assert(horizontal > 0 && (await drag(true)) > 0);
  await pg.reload();
  await pg.waitForFunction(() => typeof window.render_game_to_text === 'function');
  await press(pg, 'solo');
  await until(pg, (v) => v.mode === 'solo', 'resume');
  assert((await drag()) * on > 0);
  await pg.close();
}
