const assert = require('node:assert/strict');
const { mkdirSync, writeFileSync } = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { inspectPng } = require('./lib/autochess-screenshot.cjs');
const base = process.env.PRE_STREAM_BASE_URL || 'http://127.0.0.1:4180';
const output = '.tmp/pre-stream-round2-2026-10-26';
const errors = [], screenshots = [], observations = [];
const state = page => page.evaluate(() => JSON.parse(window.render_game_to_text()));
const advance = (page, ms) => page.evaluate(value => window.advanceTime(value), ms);
const foods = ['bread', 'berry', 'cream', 'mint'];
async function visit(page, id) {
  await page.locator(`[data-station="${id}"]`).click();
  for (let i = 0; i < 180; i++) {
    const current = await state(page);
    if (current.minigame?.kind === id) return;
    await advance(page, 96);
  }
  throw new Error(`Cannot reach ${id}`);
}
async function capture(page, name) {
  await page.waitForTimeout(180);
  const file = path.join(output, `${name}.png`);
  const pixels = inspectPng(await page.screenshot({ path: file, fullPage: true, animations: 'disabled' }));
  const layout = await page.evaluate(() => ({ width: innerWidth, scrollWidth: document.documentElement.scrollWidth,
    canvas: [...document.querySelectorAll('canvas')].map(item => ({ width: item.width, height: item.height })),
    notices: [...document.querySelectorAll('[role="status"]')].map(item => ({ text: item.textContent, height: item.getBoundingClientRect().height })) }));
  assert.ok(layout.scrollWidth <= layout.width + 1);
  assert.ok(layout.canvas[0]?.width > 200);
  assert.ok(layout.notices.every(item => item.height < 100), 'feedback must not stretch over the room');
  screenshots.push({ file, pixels, layout, state: await state(page) });
}
(async () => {
  mkdirSync(output, { recursive: true });
  assert.equal((await fetch(`${base}/game/pre-stream`)).status, 200);
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--disable-speech-api'] });
  try {
    for (const width of [1280, 390, 320]) {
      const context = await browser.newContext({ viewport: { width, height: width < 500 ? 844 : 800 }, hasTouch: width < 500, isMobile: width < 500 });
      await context.addInitScript(() => {
        if ('speechSynthesis' in window) window.speechSynthesis.speak = () => {};
        Element.prototype.requestPointerLock = () => Promise.resolve();
        document.exitPointerLock = () => {};
      });
      const page = await context.newPage();
      page.on('pageerror', error => errors.push(error.message));
      page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
      await page.goto(`${base}/game/pre-stream`);
      await page.waitForFunction(() => document.querySelector('#start-game') && !document.querySelector('#start-game').disabled);
      await page.locator('#start-game').click();
      await visit(page, 'food');
      await capture(page, `food-teaching-${width}`);
      let current = await state(page);
      const expected = foods.indexOf(current.minigame.sequence[0]);
      await page.locator(`[data-food-pastry="${(expected + 1) % 3}"]`).click();
      await page.locator('[data-food-slot="0"]').click();
      assert.match(await page.locator('[data-tone="retry"]').innerText(), /第1盘需要/);
      await capture(page, `food-retry-${width}`);
      for (const slot of [2, 0, 1]) {
        current = await state(page);
        const pastry = foods.indexOf(current.minigame.sequence[slot]);
        await page.locator(`[data-food-pastry="${pastry}"]`).click();
        assert.equal(await page.locator(`[data-food-slot="${slot}"]`).getAttribute('data-match'), 'true');
        await page.locator(`[data-food-slot="${slot}"]`).click();
        if (slot === 2) assert.equal(await page.locator('[data-tone="success"]').count(), 1);
      }
      assert.deepEqual((await state(page)).completed, ['food']);
      await capture(page, `food-complete-${width}`);
      assert.equal(await page.locator('[data-prep-completion]').evaluate(item => getComputedStyle(item).pointerEvents), 'none');
      await page.keyboard.press('KeyX');
      assert.equal((await state(page)).movement.dashes, 1, 'completion receipt never gates input');
      await visit(page, 'cat');
      await page.keyboard.down('Space');
      await advance(page, 70);
      await page.keyboard.up('Space');
      assert.match(await page.locator('[data-tone="retry"]').innerText(), /倒少了/);
      await capture(page, `cat-correction-${width}`);
      observations.push({ width, completed: (await state(page)).completed, phase: (await state(page)).phase });
      await context.close();
    }
    assert.deepEqual(errors, []);
    writeFileSync(path.join(output, 'report.json'), JSON.stringify({ screenshots, observations, errors }, null, 2));
    console.log(JSON.stringify({ screenshots: screenshots.length, observations, errors }));
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
