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
  const args = ['--mute-audio', '--disable-speech-api'];
  if (process.env.OSHI_SOFTWARE === '1') args.push('--use-angle=swiftshader', '--enable-unsafe-swiftshader');
  const browser = await chromium.launch({ channel: 'chrome', args });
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
      const cache = r.headers()['cache-control'];
      if (!r.ok() || !/immutable/.test(cache)) errors.push([r.status(), r.url(), cache]);
    });
    const scene = async (mode, name) => {
      await page.waitForFunction(
        (targetMode) => {
          if (!window.render_game_to_text) return false;
          const s = JSON.parse(window.render_game_to_text());
          return s.ready && !s.loading && s.mode === targetMode;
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
          audio: entries.filter((e) => e.name.includes('/assets/phone/')).length,
        };
      });
      console.log(name, JSON.stringify(report));
      assert(report.canvas.every(Boolean));
      assert.equal(report.audio, 0);
      const shot = await page.screenshot({ path: `output/oshi/${name}.png`, fullPage: true });
      const stats = await sharp(shot).stats();
      assert(stats.channels.slice(0, 3).some((c) => c.mean > 12 && c.stdev > 12));
      return report;
    };
    await page.goto(url);
    const cold = await scene('title', 'webCold');
    assert.equal(cold.models, 1);
    assert.equal(await page.locator('#frameLimit').inputValue(), '60');
    await page.selectOption('#frameLimit', '30');
    await page.goto('about:blank');
    await page.goto(url);
    const warm = await scene('title', 'webWarm');
    assert.equal(warm.wire, 0);
    assert.equal(await page.locator('#frameLimit').inputValue(), '30');
    await page.click('#pantry');
    await page.click('[data-dish="3"]');
    const food = await scene('title', 'webFood48');
    assert.equal(food.models, warm.models);
    assert(await page.evaluate(() => performance.getEntriesByType('resource').some(r => r.name.includes('/menu48.'))));
    await page.click('[data-mealapply]');
    await page.click('#outfitter');
    await page.click('[data-look="1"]');
    await page.click('[data-coat="1"]');
    await page.click('[data-gear="6"]');
    const outfit = await scene('title', 'webLook47');
    assert.equal(outfit.models, warm.models);
    await page.click('[data-fit="weapon"]');
    await page.click('[data-gear="7"]');
    const detail = await scene('title', 'webWeapon47');
    assert.equal(detail.models, warm.models);
    const choice = await page.evaluate(() => JSON.parse(window.render_game_to_text()).fitting);
    assert.equal(choice.view, 'weapon');
    assert.equal(choice.weapon, 7);
    assert.equal(choice.equipped, 0);
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(() => JSON.parse(window.render_game_to_text()).save.guise), 0);
    await page.click('#outfitter');
    await page.click('[data-look="1"]');
    await page.click('[data-coat="1"]');
    await page.click('[data-fit="apply"]');
    const wearing = async () => {
      const s = await page.evaluate(() => JSON.parse(window.render_game_to_text()));
      assert.equal(s.appearance, '獭獭栞人');
      assert.equal(s.save.jacket, 1);
    };
    await wearing();
    await page.click('#archive');
    await page.click('#fanTab');
    await page.locator('.fanGuide .supporter img').evaluateAll((imgs) => Promise.all(imgs.map((img) => img.decode())));
    const fans = await scene('archive', 'webFans46');
    assert.equal(fans.models, warm.models);
    assert.equal(await page.locator('.fanGuide [data-fan]').count(), 6);
    await page.click('.specimen[data-preview="3"]');
    await page.click('[data-pose="2"]');
    await page.keyboard.press('ArrowRight');
    const preview = await scene('archive', 'webStage46');
    assert.equal(preview.models, warm.models);
    const inspection = await page.evaluate(() => JSON.parse(window.render_game_to_text()).fanPreview);
    assert.equal(inspection.kind, 'pup');
    assert.equal(inspection.supporter, 'mofu');
    assert.equal(inspection.pose, 2);
    await page.click('[data-fan="4"]');
    const training = await scene('raid', 'webDrill46');
    const drilling = await page.evaluate(() => JSON.parse(window.render_game_to_text()));
    assert.equal(drilling.practice.fan, 'pup');
    assert.equal(drilling.actors[0].model, 'pup');
    assert.equal(drilling.save.runs, 0);
    assert.equal(training.models, warm.models);
    await page.keyboard.press('Escape');
    await page.click('#endPractice');
    await page.waitForSelector('#fanTab.selected');
    await page.click('#wildTab');
    await page.waitForSelector('[data-encounter="3"]');
    await page.locator('.encounters img').evaluateAll((images) => Promise.all(images.map((image) => image.decode())));
    const notes = await scene('archive', 'webGuide');
    assert.equal(notes.models, 1);
    await page.click('[data-encounter="3"] img');
    const practice = await scene('raid', 'webGiant');
    assert.equal(practice.models, 2);
    const giant = await page.evaluate(() => JSON.parse(window.render_game_to_text()));
    assert.equal(giant.save.runs, 0);
    assert(giant.actors.some((a) => a.wild === 'xingsha' && a.model === 'xingsha'));
    await page.keyboard.press('Escape');
    await page.click('#endPractice');
    await page.click('#backTitle');
    await page.goto(url);
    await page.click('#launch');
    const raid = await scene('raid', 'webRaid');
    assert(raid.decoded >= 7 && raid.decoded < 15);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#frameLimit').inputValue(), '30');
    assert.equal(await page.locator('#outfitter, #fitStage').count(), 0);
    await page.selectOption('#frameLimit', '60');
    await page.click('#resume');
    await page.waitForFunction(() => {
      const s = JSON.parse(window.render_game_to_text());
      return s.mode === 'raid' && !s.loading && s.frameLimit === 60;
    });
    assert.equal(await page.evaluate(() => JSON.parse(window.render_game_to_text()).player.ration), 3);
    assert(await page.evaluate(() => performance.getEntriesByType('resource').some(r => r.name.includes('/storefront48.'))));
    await page.keyboard.press('m');
    await page.click('[data-explore]');
    await page.click('button[data-layer="3"]');
    await scene('map', 'webShops48');
    assert.equal(await page.locator('.shopRow').count(), 5);
    assert((await page.locator('#atlas .mapPins title').allTextContents()).includes('看看书店'));
    await page.goto(url);
    await page.click('#dream');
    const dream = await scene('raid', 'webDream');
    assert(dream.decoded <= 3);
    await wearing();
    // Reach the title before seeding a resident save. Leaving the dream
    // flushes the previous journal on pagehide.
    await page.goto(url);
    await page.waitForSelector('#base');
    await page.evaluate(() => {
      localStorage.setItem('oshi.wuxing.1', JSON.stringify({ guise: 1, jacket: 1, room: 1, owned: ['sui-cat', 'mofu'] }));
    });
    await page.goto(url);
    await page.click('#base');
    const house = await scene('house', 'webHouse');
    assert(house.decoded >= 3 && house.decoded < 6);
    await page.keyboard.press('b');
    await page.click('[data-tab="2"]');
    await page.click('#pantry');
    await page.click('[data-dish="1"]');
    await page.click('[data-mealapply]');
    assert((await page.locator('#pantry').textContent()).includes('蛋挞'));
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => JSON.parse(window.render_game_to_text()).mode === 'house');
    await page.keyboard.press('b');
    await page.click('[data-tab="8"]');
    await page.click('[data-stay="sui-cat"]');
    await page.click('[data-evening="portrait"]');
    await page.waitForFunction(() => JSON.parse(window.render_game_to_text()).house?.evening);
    await page.keyboard.press('e');
    await page.waitForFunction(() => JSON.parse(window.render_game_to_text()).house?.evening?.saved);
    await scene('house', 'webTogether');
    await wearing();
    await page.keyboard.press('b');
    await page.click('#studio');
    await page.click('[data-shot="crop2"]');
    await page.click('[data-shot="card"]');
    await scene('base', 'webStudio');
    await page.click('[data-shot="keep"]');
    await page.click('[data-shot="exit"]');
    await page.keyboard.press('f');
    await page.waitForFunction(() => !JSON.parse(window.render_game_to_text()).house?.evening);
    await page.keyboard.press('b');
    await page.click('[data-tab="8"]');
    await page.click('#openPrints');
    await page.locator('.largePrint').evaluate((im) => im.decode());
    await scene('base', 'webAlbum');
    await page.click('#exitPrints');
    await page.click('[data-date="sui-cat"]');
    await scene('raid', 'webDate');
    await wearing();
    // Visit the actual web manifest via the public waypoints. The same
    // three texture files should serve the sky and its reflection.
    await page.goto(url);
    await page.click('#roam');
    await page.waitForFunction(() => {
      const s = JSON.parse(window.render_game_to_text());
      return s.roaming && s.locked && !s.loading;
    });
    await page.keyboard.press('m');
    await page.locator('.waypoint').filter({ hasText: '文惠桥北端' }).locator('[data-hop]').click();
    await page.keyboard.press('p');
    await page.locator('#hud').waitFor({ state: 'hidden' });
    await scene('raid', 'webWenhui');
    const coast = await page.evaluate(() => {
      const s = JSON.parse(window.render_game_to_text());
      const pictures = performance.getEntriesByType('resource').filter((e) => e.name.includes('/textures/jiang-'));
      return {
        x: s.player.x,
        photos: pictures.map((e) => e.name.split('/jiang-')[1].split('.')[0]).sort(),
        bytes: pictures.reduce((sum, e) => sum + e.decodedBodySize, 0),
      };
    });
    console.log('Wenhui', coast);
    assert(Math.abs(coast.x - 190.33) < 0.1);
    assert.deepEqual(coast.photos, ['jiahe', 'panlong', 'wenhui']);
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
