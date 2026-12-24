// Run from the repository root with a packaged play.html (or pass dev).
// Reuse its assets with the current source, placing probes only in the test page.
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
const { quiet } = require('./verify.cjs');
const { chromium } = require('../../tmp/oshi/node_modules/playwright-core');
const esbuild = require('../../tmp/oshi/node_modules/esbuild');
const sharp = require('../../tmp/oshi/node_modules/sharp');

const dir = 'tmp/oshi/date40';
const file = dir + '/outing.html';
const probe = `
  import { dateSpots as sites, offset as spotOffset } from './outing-plan';
  import { roster as residents } from './entity';
  window.outingTest = (op) => {
    if (op === 'setup') {
      save.owned = ['sui'];
      save.bank = 20;
      menu('house');
      desk.tab = 8;
      menu('base');
    } else if (typeof op === 'number') {
      const s = sites[op];
      Object.assign(g.player, spotOffset(s, 0, 2.1));
      g.yaw = s.yaw + Math.PI;
      g.player.yaw = g.yaw;
    } else if (op === 'road' || op === 'stairs') {
      Object.assign(g.player, op === 'road' ? {x:0,z:-140} : {x:-26,z:-156});
      g.yaw = Math.PI;
    } else if (op === 'fight') {
      save.owned = residents.slice();
      save.dates = residents.slice();
      g.start(1225);
      Object.assign(g.player,{x:-30,z:-161,y:0});
      g.yaw = -Math.PI/2;
      menu('raid');
    } else if (op === 'read') {
      const { partner, visitors, site } = g.outing;
      return {
        prompt: g.prompt(), activity: site?.act, bank: save.bank,
        dates: save.dates, called: g.called, joined: g.finale.joined,
        z:g.player.z, gap:partner && Math.hypot(partner.x-g.player.x,partner.z-g.player.z),
        visitors:visitors.length,
      };
    }
  };
`;

function build() {
  const source = fs.readFileSync('output/oshi/' + (process.argv[2] || 'play') + '.html', 'utf8');
  const start = source.indexOf('const assets=');
  assert(start > 0);
  const assets = source.slice(start, source.indexOf('};', start) + 2);
  const code = esbuild.buildSync({
    stdin: { contents: fs.readFileSync('toy/oshi/main.ts', 'utf8') + probe, loader: 'ts', resolveDir: __dirname },
    bundle: true,
    write: false,
    minify: true,
  }).outputFiles[0].text;
  const shell = fs.readFileSync('toy/oshi/index.html', 'utf8').split('</body>')[0];
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(file, shell + '<script>' + assets + code + '</script></body></html>');
}

async function run() {
  build();
  const browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--disable-speech-api'] });
  const errors = [];
  try {
    const page = await browser.newPage({ viewport: { width: 1120, height: 630 } });
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (e) => {
      if (e.type() === 'error') errors.push(e.text().slice(0, 150));
    });
    await quiet(page);
    await page.addInitScript(() => {
      window.requestAnimationFrame = () => 0;
    });
    await page.goto(pathToFileURL(path.resolve(file)).href);
    await page.waitForSelector('#launch', { timeout: 24000 });
    const step = (n) => page.evaluate((ms) => window.advanceTime(ms), n);
    const apply = (n) => page.evaluate((x) => window.outingTest(x), n);
    const read = () => apply('read');
    const use = () => page.keyboard.press('KeyE');
    const walk = async (ms) => {
      await page.keyboard.down('KeyW');
      await step(ms);
      await page.keyboard.up('KeyW');
      await step(320);
    };
    const snap = async (id) => {
      const state = await page.evaluate(() => JSON.parse(window.render_game_to_text()));
      assert(state.ready && state.mode === 'raid');
      const canvas = await page.locator('canvas').first().boundingBox();
      assert(canvas.width === 1120 && canvas.height === 630);
      const buf = await page.screenshot();
      const thumb = await sharp(buf).resize(440).png().toBuffer();
      assert((await sharp(thumb).stats()).channels[0].stdev > 10);
      fs.writeFileSync(dir + '/' + id + '.png', thumb);
    };
    await apply('setup');
    await step(100);
    await page.locator('[data-date="sui"]').evaluate((b) => b.click());
    await step(100);
    await walk(831);
    const a = await read();
    assert(a.z < -161 && a.gap < 2.5 && !a.dates.length);
    await snap('walk');
    for (const [index, activity] of [
      [3, 'lap'],
      [2, 'lean'],
      [4, 'pull'],
      [9, 'dip'],
      [0, 'snack'],
      [6, 'tree'],
      [7, 'chat'],
    ]) {
      await apply(index);
      await step(130);
      await use();
      await step(2160);
      const active = await read();
      assert.equal(active.activity, activity);
      assert.deepEqual(active.dates, ['sui']);
      await snap('spot' + index);
      if(index===3) {
        await page.keyboard.press('f');
        await step(1100);
        await snap('reverseLap');
      }
      if (index === 7) await walk(200);
      else await use();
      await step(20);
      assert(!(await read()).activity);
    }
    assert.equal((await read()).bank, 18);
    for (const [edge, z] of [
      ['road', -138],
      ['stairs', -155],
    ]) {
      await apply(edge);
      await walk(650);
      assert((await read()).z <= z);
    }
    await apply('fight');
    await step(230);
    const visitors = await read();
    assert.equal(visitors.visitors, 31);
    assert.match(visitors.prompt, /小粉帽/);
    await snap('fight');
    await use();
    await step(80);
    const after = await read();
    assert.deepEqual(after.joined, ['sui']);
    assert.deepEqual(after.called, ['sui']);
    assert.doesNotMatch(after.prompt, /小粉帽/);
    assert.deepEqual(errors, []);
    console.log(
      'Outing: walking, 7 activities, saved date, snacks, both exits and recruitment among 31 guests passed.',
    );
  } finally {
    if (errors.length) console.error(errors.slice(0, 5));
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
