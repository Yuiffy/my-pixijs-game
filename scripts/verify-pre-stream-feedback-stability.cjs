const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { mkdirSync, writeFileSync } = require('node:fs');
const { inspectPng } = require('./lib/autochess-screenshot.cjs');
const output = '.tmp/pre-stream-round2-2026-10-26/stability';
const advance = (page, ms) => page.evaluate(value => window.advanceTime(value), ms);
const state = page => page.evaluate(() => JSON.parse(window.render_game_to_text()));
(async () => {
  mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--disable-speech-api'] });
  const errors = [], observations = [];
  try {
    for (const width of [1280, 390, 320]) {
      const context = await browser.newContext({ viewport: { width, height: width < 500 ? 740 : 800 }, isMobile: width < 500, hasTouch: true });
      await context.addInitScript(() => { if ('speechSynthesis' in window) window.speechSynthesis.speak = () => {}; Element.prototype.requestPointerLock = () => Promise.resolve(); document.exitPointerLock = () => {}; });
      const page = await context.newPage();
      page.on('pageerror', error => errors.push(error.message));
      page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
      await page.goto('http://127.0.0.1:4180/game/pre-stream');
      await page.waitForFunction(() => document.querySelector('#start-game') && !document.querySelector('#start-game').disabled);
      await page.locator('#start-game').click();
      await page.locator('[data-station="toilet"]').click();
      for (let i = 0; i < 160 && (await state(page)).minigame?.kind !== 'toilet'; i++) await advance(page, 96);
      await page.waitForTimeout(300);
      const before = await page.locator('[data-aim-area]').boundingBox();
      await advance(page, 3500);
      await page.waitForTimeout(100);
      const after = await page.locator('[data-aim-area]').boundingBox();
      console.log(JSON.stringify({ width, before, after, drift: after.y - before.y }));
      if (process.env.PRE_STREAM_DIAGNOSE_ONLY) continue;
      assert.ok(Math.abs(before.y - after.y) < 1, 'feedback expiry must not move the aim surface');
      const client = await context.newCDPSession(page);
      const point = mini => ({ x: before.x + before.width * mini.targetX, y: before.y + before.height * mini.targetY, id: 1 });
      await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point((await state(page)).minigame)] });
      for (let i = 0; i < 360 && (await state(page)).minigame.stage !== 'flush-ready'; i++) {
        await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [point((await state(page)).minigame)] });
        await advance(page, 50);
      }
      await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      assert.equal((await state(page)).minigame.stage, 'flush-ready');
      await page.locator('[data-flush]').tap();
      await advance(page, 1900);
      assert.ok((await state(page)).completed.includes('toilet'));
      const file = `${output}/toilet-complete-${width}.png`;
      const pixels = inspectPng(await page.screenshot({ path: file, fullPage: true }));
      observations.push({ width, before, after, file, pixels, state: await state(page), canvas: await page.locator('canvas').evaluate(item => ({ width: item.width, height: item.height })) });
      await context.close();
    }
    assert.deepEqual(errors, []);
    writeFileSync(`${output}/report.json`, JSON.stringify({ observations, errors }, null, 2));
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
