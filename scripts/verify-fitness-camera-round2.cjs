const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const assert = require('node:assert/strict');
const { chromium } = require(require.resolve('playwright', { paths: [process.cwd(), path.join(os.homedir(), '.codex/skills/develop-web-game')] }));
const { inspectPng } = require('./lib/autochess-screenshot.cjs');
const base = process.env.FITNESS_BASE_URL || 'http://127.0.0.1:4180';
const output = process.env.FITNESS_QA_DIR || 'tmp/fitness-round2-2026-10-26/camera';

(async () => {
  assert.ok((await fetch(`${base}/game/sui-fitness`)).ok);
  fs.mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio'] });
  const report = { passed: false, errors: [], checks: [], shots: [] };
  const read = page => page.evaluate(() => JSON.parse(window.render_game_to_text()));
  const open = async (width, height) => {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 900, isMobile: width < 600 });
    page.on('pageerror', error => report.errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') report.errors.push(message.text()); });
    await page.route('**/api/visit**', route => route.fulfill({ body: '' }));
    await page.addInitScript(() => {
      if (window.speechSynthesis) window.speechSynthesis.speak = () => {};
      Element.prototype.requestPointerLock = () => Promise.resolve(); document.exitPointerLock = () => {};
    });
    await page.goto(`${base}/game/sui-fitness?seed=41&talent=strength`);
    await page.waitForFunction(() => !!window.render_game_to_text);
    await page.evaluate(() => window.advanceTime(0));
    await page.locator('#start-fitness').click();
    await page.evaluate(() => window.advanceTime(100));
    await page.waitForTimeout(250);
    return page;
  };
  const shot = async (page, name) => {
    await page.waitForTimeout(100);
    const state = await read(page);
    const file = path.join(output, `${name}.png`);
    const pixels = inspectPng(await page.screenshot({ path: file, fullPage: true }));
    assert.ok(pixels.colors > 30 && pixels.nearBlackRatio < 0.8 && pixels.transparentRatio < 0.8);
    const canvas = await page.locator('canvas').evaluate(c => ({ width: c.width, height: c.height, rect: c.getBoundingClientRect().toJSON() }));
    assert.ok(canvas.width > 0 && canvas.height > 0);
    assert.equal(state.cameraRevision, 1);
    assert.ok((await page.locator('body').innerText()).includes('动力'));
    report.shots.push({ file, state, canvas, pixels });
  };
  const choose = async page => {
    const s = await read(page);
    if (s.phase === 'upgrade') await page.locator(`[data-upgrade="${s.choices.includes('breakthrough') ? 'breakthrough' : s.choices[0]}"]`).click();
  };
  const steer = async (page, goal, frames = 80) => page.evaluate(({ goal, frames }) => {
    const held = new Set();
    const set = (code, down) => {
      if (held.has(code) === down) return;
      down ? held.add(code) : held.delete(code);
      window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true }));
    };
    const state = () => JSON.parse(window.render_game_to_text());
    let event = null;
    try {
      for (let f = 0; f < frames; f++) {
        const s = state(); if (s.phase !== 'playing') break;
        const distance = p => Math.hypot(p.x - s.player.x, p.y - s.player.y);
        let target;
        if (goal === 'combat') target = s.foods.filter(food => (food.kind === 'jerky' || food.kind === 'tea') && food.telegraph > 0 && distance(food) < 220).sort((a, b) => distance(a) - distance(b))[0] || [...s.foods].sort((a, b) => distance(a) - distance(b))[0];
        else if (goal === 'pickup') target = [...s.pickups].sort((a, b) => distance(a) - distance(b))[0];
        else target = s.zones.find(zone => zone.kind === goal);
        if (!target) { window.advanceTime(100); continue; }
        if (goal !== 'combat' && goal !== 'pickup' && distance(target) < 24) { event = 'arrived'; break; }
        const dx = target.x - s.player.x, dy = target.y - s.player.y;
        set('KeyA', dx < -5); set('KeyD', dx > 5); set('KeyW', dy < -5); set('KeyS', dy > 5);
        set('Space', goal === 'combat' && distance(target) < 170 && s.dashCooldown === 0 && s.stamina >= 30);
        const ids = s.pickups.map(p => p.id);
        window.advanceTime(1000 / 60);
        const after = state();
        if (goal === 'pickup' && ids.length && after.totalXp > s.totalXp && after.pickups.length < ids.length) { event = 'collected'; break; }
        if (goal === 'combat' && after.effects.some(e => e.text)) { event = after.effects.some(e => e.text?.startsWith('截击')) ? 'interception' : 'hit'; break; }
      }
    } finally { [...held].forEach(code => set(code, false)); }
    return { event, state: state() };
  }, { goal, frames });
  try {
    const desktop = await open(1440, 1000);
    assert.equal((await read(desktop)).camera.compact, false);
    await shot(desktop, 'desktop-whole-world'); await desktop.close();
    for (const width of [390, 320]) {
      const page = await open(width, 844);
      let s = await read(page);
      assert.ok(s.camera.compact && s.camera.width <= 560);
      assert.ok(Math.abs(s.camera.width / s.camera.height - s.viewport.width / s.viewport.height) < 0.001);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      const stick = await page.getByTestId('fitness-joystick').boundingBox();
      const dash = await page.getByRole('button', { name: '冲刺 Space', exact: true }).boundingBox();
      await shot(page, `phone-${width}-layout`); assert.ok(stick.y + stick.height <= 844 && dash.y + dash.height <= 844, JSON.stringify({stick,dash}));
      await shot(page, `phone-${width}-start`);
      const cdp = await page.context().newCDPSession(page);
      const p1 = { id: 1, x: stick.x + stick.width / 2 + 24, y: stick.y + stick.height / 2 };
      const p2 = { id: 2, x: dash.x + dash.width / 2, y: dash.y + dash.height / 2 };
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p1] });
      await page.evaluate(() => window.advanceTime(1000 / 60));
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p1, p2] });
      await page.evaluate(() => window.advanceTime(100));
      s = await read(page); assert.equal(s.dashUses, 1); assert.ok(s.dashDirection.x > 0.9);
      await shot(page, `phone-${width}-touch-dash`);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
      for (const zone of ['home', 'gym', 'swim']) {
        for (let refill = 0; refill < 50 && (await read(page)).motivation < 28; refill++) {
          await choose(page);
          const current = await read(page);
          await steer(page, current.pickups.length ? 'pickup' : 'combat', 90);
        }
        let arrived = false;
        for (let i = 0; i < 15; i++) { await choose(page); const result = await steer(page, zone, 100); if (result.event === 'arrived') { arrived = true; break; } }
        assert.ok(arrived, `reach ${zone}`);
        const before = await read(page);
        const workout = await page.getByRole('button', { name: '锻炼 E', exact: true }).boundingBox();
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ id: 3, x: workout.x + workout.width / 2, y: workout.y + workout.height / 2 }] });
        await page.evaluate(() => window.advanceTime(2200));
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
        const after = await read(page);
        assert.ok(after.workouts[zone] > before.workouts[zone], `train ${zone}`);
        await choose(page); await shot(page, `phone-${width}-${zone}`);
      }
      s = await read(page); assert.ok(Object.values(s.workouts).every(n => n > 0));
      let hit = false;
      for (let i = 0; i < 80; i++) { await choose(page); const result = await steer(page, 'combat', 100); if (result.event) { hit = true; break; } }
      assert.ok(hit); await shot(page, `phone-${width}-breakthrough`);
      let collected = false;
      for (let i = 0; i < 60; i++) { await choose(page); const result = await steer(page, 'pickup', 100); if (result.event === 'collected') { collected = true; break; } }
      assert.ok(collected); await shot(page, `phone-${width}-collected`);
      await page.getByRole('button', { name: '暂停', exact: true }).click();
      const paused = await read(page); await page.evaluate(() => window.advanceTime(1000));
      assert.deepEqual(await read(page), paused);
      await shot(page, `phone-${width}-paused`);
      report.checks.push(`${width}px actual aspect, visible controls, two-touch dash, all three station touch workouts, real dash hit, star collection, pause freeze`);
      await page.close();
    }
    const landscape = await open(844, 390);
    assert.equal((await read(landscape)).camera.compact, false);
    const controls = await landscape.getByTestId('fitness-joystick').boundingBox(); assert.ok(controls.y >= 0 && controls.y + controls.height <= 390);
    await shot(landscape, 'landscape-full-field'); await landscape.close();
    report.checks.push('desktop and landscape retain original whole-field framing');
    const warning = await open(390, 844);
    const foundWarning = await warning.evaluate(() => {
      for (let i = 0; i < 600; i++) {
        window.advanceTime(100);
        const s = JSON.parse(window.render_game_to_text());
        if (s.phase !== 'playing') return false;
        if (s.foods.some(f => (f.kind === 'tea' || f.kind === 'jerky') && (f.telegraph > 0 || f.rush > 0) &&
          (f.x < s.camera.x || f.x > s.camera.x + s.camera.width || f.y < s.camera.y || f.y > s.camera.y + s.camera.height) && Math.hypot(f.x - s.player.x, f.y - s.player.y) < 480)) return true;
      }
      return false;
    });
    assert.ok(foundWarning, 'natural offscreen telegraph'); await shot(warning, 'phone-offscreen-charge'); await warning.close();
    report.checks.push('natural offscreen tea/jerky charge is visible as an edge warning');
    const realtime = await open(390, 844);
    await realtime.reload(); await realtime.waitForFunction(() => !!window.render_game_to_text);
    await realtime.locator('#start-fitness').tap();
    const before = await read(realtime);
    await realtime.keyboard.down('d'); await realtime.waitForTimeout(700); await realtime.keyboard.up('d');
    const after = await read(realtime);
    assert.ok(after.player.x > before.player.x + 60 && after.camera.x > before.camera.x);
    await shot(realtime, 'phone-normal-raf');
    await realtime.setViewportSize({ width: 844, height: 390 }); await realtime.waitForTimeout(200);
    assert.equal((await read(realtime)).camera.compact, false);
    await shot(realtime, 'rotated-landscape'); await realtime.close();
    report.checks.push('normal RAF follow and live portrait to landscape resize');
    assert.deepEqual(report.errors, []); report.passed = true;
  } finally {
    fs.writeFileSync(path.join(output, 'report.json'), JSON.stringify(report, null, 2));
    await browser.close();
  }
  console.log(JSON.stringify({ passed: report.passed, checks: report.checks, shots: report.shots.length, errors: report.errors }));
})().catch(error => { console.error(error); process.exitCode = 1; });
