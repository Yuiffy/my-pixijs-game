// From the repo root: node toy/oshi/look.cjs [build] [--proof]
// Use --baseline only to measure the original, unfiltered game.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('../../tmp/oshi/node_modules/playwright-core');
const sharp = require('../../tmp/oshi/node_modules/sharp');
const build = process.env.OSHI_BUILD || process.argv.slice(2).find((arg) => !arg.startsWith('--')) || 'dev';
const file = path.resolve('output/oshi', build + '.html');

// No real pointer, focus or sound API is needed for these lifecycle tests.
function controls() {
  if (window.speechSynthesis) window.speechSynthesis.speak = () => {};
  window.requestAnimationFrame = () => 0;
  let lock = null;
  const changed = () => document.dispatchEvent(new Event('pointerlockchange'));
  const test = (window.controls = {
    mode: 'raw',
    requests: [],
    hidden: false,
    deferExit: false,
    changed,
    grant(target) {
      lock = target;
      changed();
    },
    visible(visible) {
      test.hidden = !visible;
      document.dispatchEvent(new Event('visibilitychange'));
    },
  });
  Object.defineProperty(document, 'hidden', { get: () => test.hidden });
  Object.defineProperty(document, 'pointerLockElement', { get: () => lock });
  document.exitPointerLock = () => {
    lock = null;
    if (!test.deferExit) changed();
  };
  function request(options) {
    const raw = !!options?.unadjustedMovement;
    test.requests.push(raw ? 'raw' : 'basic');
    if (raw && test.mode === 'unsupported')
      return Promise.reject(new DOMException('Unavailable', 'NotSupportedError'));
    if (raw && test.mode === 'legacy') throw new TypeError('No options');
    if (test.mode === 'denied') return Promise.reject(new DOMException('Denied', 'NotAllowedError'));
    if (test.mode === 'error') {
      document.dispatchEvent(new Event('pointerlockerror'));
      return;
    }
    if (test.mode === 'silent') return;
    if (test.mode === 'pending') {
      return new Promise((resolve) => {
        test.finish = () => {
          test.grant(this);
          resolve();
        };
      });
    }
    test.grant(this);
    if (test.mode !== 'legacy') return Promise.resolve();
  }
  Object.defineProperty(Element.prototype, 'requestPointerLock', {
    get: () => (test.mode === 'missing' ? undefined : request),
  });
}

async function run() {
  assert(fs.existsSync(file), 'Build first: ' + file);
  const browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--disable-speech-api'] });
  try {
    const width = 1040;
    const height = 620;
    const page = await browser.newPage({ viewport: { width, height } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    await page.addInitScript(controls);
    await page.goto(pathToFileURL(file).href);
    await page.waitForFunction(() => window.render_game_to_text && JSON.parse(window.render_game_to_text()).ready,
      null, { polling: 50 });
    const state = () => page.evaluate(() => JSON.parse(window.render_game_to_text()));
    const click = (id) => page.evaluate((i) => document.getElementById(i).click(), id);
    const advance = (ms) => page.evaluate((t) => window.advanceTime(t), ms);
    const key = (code, type) => page.evaluate(([code, type]) => {
      for (const k of type ? [type] : ['keydown', 'keyup'])
        window.dispatchEvent(new KeyboardEvent(k, { code, cancelable: true }));
    }, [code, type]);
    const move = (x, y, count = 1) => page.evaluate(([x, y, n]) => {
      for (let i = 0; i < n; i++)
        document.dispatchEvent(new MouseEvent('mousemove', { movementX: x, movementY: y, bubbles: true }));
    }, [x, y, count]);
    const configure = (mode) => page.evaluate((m) => {
      window.controls.mode = m;
      window.controls.requests = [];
    }, mode);
    const requests = () => page.evaluate(() => window.controls.requests);
    const expect = async (mode, locked, mouse = {}) => {
      const s = await state();
      assert.equal(s.mode, mode);
      assert.equal(s.locked, locked);
      for (const [field, value] of Object.entries(mouse))
        assert.equal(s.mouse[field], value, field + ': ' + JSON.stringify(s.mouse));
      return s;
    };
    const near = (actual, expected) =>
      assert(Math.abs(expected - actual) < 0.011, 'expected ' + expected + ', actual ' + actual);
    const turned = async (before, yaw, pitch) => {
      const after = await state();
      near(after.yaw - before.yaw, yaw);
      near(after.pitch - before.pitch, pitch);
    };
    const blocked = async () => {
      const before = await state();
      await move(89, -61);
      await turned(before, 0, 0);
    };
    await click('book');
    await key('Digit1');
    await advance(16);
    const spawn = await state();
    assert.equal(spawn.mode, 'raid');
    await move(1250, -605);
    const spike = await state();
    const degrees = (r) => Math.round((r * 1800) / Math.PI) / 10;
    console.log(build, 'spike Δ yaw/pitch (deg)', degrees(spike.yaw - spawn.yaw), degrees(spike.pitch - spawn.pitch));
    if (process.argv.includes('--baseline')) {
      assert.deepEqual(errors, []);
      return;
    }
    await turned(spawn, 0, 0);
    assert.deepEqual(await requests(), ['raw']);
    for (const [x, y] of [[257, -80], [-257, -80], [20, 257], [20, -257], [-1000, 605]]) await move(x, y);
    await turned(spawn, 0, 0);
    await expect('raid', true, { dropped: 6, fallback: false });
    await move(256, 0);
    await move(-256, 0);
    await move(96, 0, 16);
    await turned(spawn, 1536 * 0.0026, 0);
    await move(-96, 0, 16);
    await move(28, -14);
    await turned(spawn, 28 * 0.0026, -14 * 0.0023);
    await move(-28, 14);
    await expect('raid', true, { dropped: 6 });
    await key('KeyQ');
    const locked = await state();
    assert(locked.lock >= 0, 'Q should lock onto a nearby operator');
    await move(124, 65);
    await turned(locked, 0, 65 * 0.0023);
    await key('KeyQ');
    assert.equal((await state()).lock, -1);
    await advance(16);
    if (process.argv.includes('--proof')) {
      const dir = 'tmp/oshi/camera';
      fs.mkdirSync(dir, { recursive: true });
      const canvas = await page.locator('canvas').first().boundingBox();
      assert(canvas.width === width && canvas.height === height);
      assert.equal(await page.locator('#overlay').isVisible(), false);
      const png = await page.screenshot({ path: dir + '/look.png', fullPage: true });
      const stats = await sharp(png).stats();
      assert(stats.channels[0].stdev > 5 && stats.channels[1].mean > 10);
      fs.writeFileSync(dir + '/look.json', JSON.stringify(await state(), null, 2));
    }
    console.log('raw, spikes, fast turns, lock-on passed');
    await key('AltLeft', 'keydown');
    await key('AltRight', 'keydown');
    await key('AltLeft', 'keyup');
    await expect('raid', false, { altHeld: true });
    await page.evaluate(() => window.dispatchEvent(new MouseEvent('mousedown', { button: 0 })));
    assert.equal((await state()).player.act, 'idle');
    await blocked();
    await key('AltRight', 'keyup');
    await expect('raid', true, { altHeld: false });
    await page.evaluate(() => { window.controls.deferExit = true; });
    await key('AltLeft');
    await expect('raid', true, { releasing: true });
    await blocked();
    await page.evaluate(() => {
      window.controls.deferExit = false;
      window.controls.changed();
    });
    await expect('raid', true, { releasing: false, altHeld: false });
    for (const [code, mode] of [['KeyM', 'map'], ['Tab', 'bag'], ['KeyV', 'album'], ['Escape', 'pause']]) {
      await key(code);
      await expect(mode, false);
      await blocked();
      await key(code);
      await expect('raid', true);
    }
    await page.evaluate(() => document.exitPointerLock());
    await expect('pause', false);
    await blocked();
    for (const value of [0.25, 2.5, 1]) {
      await page.evaluate((speed) => {
        const input = document.getElementById('sens');
        input.value = String(speed);
        input.dispatchEvent(new Event('input'));
      }, value);
      await click('resume');
      const before = await expect('raid', true, { sensitivity: value });
      await move(80, -36);
      await turned(before, 80 * 0.0026 * value, -36 * 0.0023 * value);
      await key('Escape');
    }
    console.log('Alt, delayed release, menus, Escape, sensitivity passed');
    for (const mode of ['unsupported', 'legacy', 'denied', 'error', 'missing']) {
      await configure(mode);
      await click('resume');
      const rawFailed = ['unsupported', 'legacy'].includes(mode);
      const before = await expect('raid', rawFailed, { pending: false, fallback: !rawFailed });
      assert.deepEqual(await requests(), rawFailed ? ['raw', 'basic'] : mode === 'missing' ? [] : ['raw']);
      await move(48, 39);
      await turned(before, 48 * 0.0026, 39 * 0.0023);
      const moved = await state();
      await move(1250, -605);
      await turned(moved, 0, 0);
      await key('Escape');
      await blocked();
    }
    // A legacy host may expose the API but silently discard requests.
    await configure('silent');
    await click('resume');
    await page.waitForFunction(() => JSON.parse(window.render_game_to_text()).mouse.fallback,
      null, { polling: 40, timeout: 4000 });
    const legacy = await expect('raid', false, { pending: false, fallback: true });
    await move(-35, 0);
    await turned(legacy, -35 * 0.0026, 0);
    await configure('raw');
    await page.evaluate(() => window.dispatchEvent(new MouseEvent('mousedown', { button: 4 })));
    await expect('raid', true, { fallback: false });
    await key('Escape');
    await configure('pending');
    await click('resume');
    await expect('raid', false, { pending: true });
    await blocked();
    await key('Escape');
    await page.evaluate(() => window.controls.finish());
    await expect('pause', false, { pending: false });
    await configure('raw');
    await click('resume');
    await key('AltLeft', 'keydown');
    await page.evaluate(() => window.dispatchEvent(new Event('blur')));
    await key('AltLeft', 'keyup');
    await expect('pause', false, { altHeld: false });
    await blocked();
    await page.evaluate(() => window.dispatchEvent(new Event('focus')));
    await click('resume');
    await expect('raid', true);
    await page.evaluate(() => window.controls.visible(false));
    await expect('pause', false);
    await blocked();
    await page.evaluate(() => window.controls.visible(true));
    await click('resume');
    await expect('raid', true);
    console.log('legacy, denied, missing, late grant, focus, hidden tab passed');
    await key('Escape');
    await click('retire');
    await click('retire');
    await expect('result', false);
    await click('base');
    const house = await expect('house', true);
    await move(-90, 31);
    await turned(house, -90 * 0.0026, 31 * 0.0023);
    await move(0, -170, 4);
    assert.equal((await state()).pitch, -0.23);
    await move(0, 10);
    near((await state()).pitch, -0.23 + 0.023);
    await move(0, 170, 4);
    assert.equal((await state()).pitch, 0.86);
    await move(0, -10);
    near((await state()).pitch, 0.86 - 0.023);
    await page.evaluate(() => window.dispatchEvent(new Event('blur')));
    await expect('base', false);
    await blocked();
    await page.evaluate(() => window.dispatchEvent(new Event('focus')));
    await key('Escape');
    await expect('house', true);
    await key('Escape');
    await click('title');
    await click('dream');
    await expect('raid', true);
    await move(0, -157, 8);
    assert.equal((await state()).pitch, -0.91);
    await move(0, 157, 8);
    assert.equal((await state()).pitch, 1.03);
    assert.deepEqual(errors, []);
    console.log('home, dream, console passed');
  } finally {
    await browser.close();
  }
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
