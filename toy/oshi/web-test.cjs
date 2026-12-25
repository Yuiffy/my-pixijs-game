// Run with the production server URL. Only uses a temporary, muted Chrome profile.
const { quiet } = require('./verify.cjs');
const { chromium } = require('../../tmp/oshi/node_modules/playwright-core');
const sharp = require('../../tmp/oshi/node_modules/sharp');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const url = new URL('/games/oshi/play.html', process.argv[2]).href;
async function run() {
  const check = await fetch(url);
  assert(check.ok);
  assert.match(check.headers.get('cache-control'), /no-cache/);
  const html = await check.text();
  assert(html.length < 90000 && !html.includes('data:image/webp;base64,'));
  const browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--disable-speech-api'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1050, height: 620 } });
    await quiet(page);
    const errors = [];
    page.on('pageerror', (e) => {
      console.error(e);
      errors.push(String(e));
    });
    page.on('console', (m) => {
      if (m.type() === 'error' && !m.text().includes('favicon')) console.log(m.text());
    });
    page.on('response', (r) => {
      if (!r.url().includes('/games/oshi/assets/')) return;
      if (!r.ok() || !/immutable/.test(r.headers()['cache-control']))
        errors.push([r.status(), r.url(), r.headers()['cache-control']]);
    });
    async function scene(mode, name) {
      await page.waitForFunction(
        (mode) => {
          if (!window.render_game_to_text) return false;
          const s = JSON.parse(window.render_game_to_text());
          return s.ready && !s.loading && s.mode === mode;
        },
        mode,
        { timeout: 25000 },
      );
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(380);
      const report = await page.evaluate(() => {
        const canvas = document.querySelector('canvas');
        const entries = performance.getEntriesByType('resource').filter((e) => e.name.includes('/games/oshi/assets/'));
        const s = JSON.parse(window.render_game_to_text());
        return {
          mode: s.mode,
          decoded: s.decoded,
          canvas: [canvas.width, canvas.height],
          files: entries.length,
          wire: entries.reduce((n, e) => n + e.transferSize, 0),
          bytes: entries.reduce((n, e) => n + e.decodedBodySize, 0),
          models: entries.filter((e) => e.name.endsWith('.glb')).length,
          audio: entries.filter((e) => e.name.endsWith('.mp3')).length,
        };
      });
      console.log(name, JSON.stringify(report));
      assert(report.canvas.every(Boolean));
      assert.equal(report.audio, 0);
      const shot = await page.screenshot({ path: 'output/oshi/' + name + '.png', fullPage: true });
      const stats = await sharp(shot).stats();
      assert(stats.channels.slice(0, 3).some((c) => c.mean > 12 && c.stdev > 12));
      return report;
    }
    await page.goto(url);
    const cold = await scene('title', 'webCold');
    assert.equal(cold.models, 1);
    await page.goto('about:blank');
    await page.goto(url);
    const warm = await scene('title', 'webWarm');
    assert.equal(warm.wire, 0);
    await page.click('#launch');
    const raid = await scene('raid', 'webRaid');
    assert(raid.decoded >= 7 && raid.decoded < 15);
    await page.goto(url);
    await page.click('#dream');
    const dream = await scene('raid', 'webDream');
    assert(dream.decoded <= 3);
    await page.evaluate(() => localStorage.setItem('oshi.wuxing.1', JSON.stringify({ room: 1, owned: ['sui-cat', 'mofu'] })));
    await page.goto(url);
    await page.click('#base');
    const house = await scene('house', 'webHouse');
    assert(house.decoded >= 3 && house.decoded < 6);
    await page.keyboard.press('b');
    await page.click('[data-tab="8"]');
    await page.click('[data-date="sui-cat"]');
    await scene('raid', 'webDate');
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
fs.mkdirSync('output/oshi', { recursive: true });
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
