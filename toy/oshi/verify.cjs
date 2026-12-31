const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('../../tmp/oshi/node_modules/playwright-core');
const sharp = require('../../tmp/oshi/node_modules/sharp');
const assert = require('node:assert/strict');

const out = 'output/oshi/';
async function quiet(page) {
  await page.addInitScript(() => {
    // Test drivers ask for an entire turn. Send the same total motion as a
    // stream of small mouse packets, leaving isolated spike tests untouched.
    window.turnOshi = (x, y = 0) => {
      const count = Math.ceil(Math.max(Math.abs(x), Math.abs(y)) / 96);
      for (let i = 0; i < count; i++) {
        const part = (n) => Math.round((n * (i + 1)) / count) - Math.round((n * i) / count);
        document.dispatchEvent(
          new MouseEvent('mousemove', { bubbles: true, movementX: part(x), movementY: part(y) }),
        );
      }
    };
    let lock = null;
    Object.defineProperty(document, 'pointerLockElement', { get: () => lock });
    Element.prototype.requestPointerLock = async function simulatedLock() {
      lock = this;
      document.dispatchEvent(new Event('pointerlockchange'));
    };
    document.exitPointerLock = () => {
      lock = null;
      document.dispatchEvent(new Event('pointerlockchange'));
    };
    if (window.speechSynthesis) window.speechSynthesis.speak = () => {};
  });
}
async function verify(run, file = 'dev', width = 1100, height = 640, panel = '#overlay') {
  const args = ['--mute-audio', '--disable-speech-api'];
  if (process.env.OSHI_SOFTWARE === '1') args.push('--use-angle=swiftshader', '--enable-unsafe-swiftshader');
  const browser = await chromium.launch({ channel: 'chrome', args });
  try {
    // Keep data isolated per run, while allowing a second tab in a save test.
    const context = await browser.newContext({ viewport: { width, height } });
    const page = await context.newPage();
    if (process.env.OSHI_SOFTWARE === '1') page.setDefaultTimeout(90000);
    const errors = [];
    page.on('pageerror', (e) => {
      console.error(e);
      errors.push(e);
    });
    page.on('console', (m) => {
      if (m.type() === 'error') {
        console.log(m.text().slice(0, 1200));
        errors.push(m.text());
      }
    });
    await quiet(page);
    if (process.env.FIXED) await page.addInitScript((seed) => {
        window.addEventListener(
          'click',
          (event) => {
            if (!['launch', 'accept'].includes(event.target.id)) return;
            const rng = Math.random;
            Math.random = () => {
              Math.random = rng;
              return seed / 4294967296;
            };
          },
          true,
        );
        const native = requestAnimationFrame;
        window.requestAnimationFrame = (fn) => native((t) => {
          if (!window.render_game_to_text || !JSON.parse(window.render_game_to_text()).ready) fn(t);
        });
      }, Number(process.env.FIXED));
    const url = pathToFileURL(path.resolve(`${out}${process.env.OSHI_BUILD || file}.html`)).href;
    const state = () => page.evaluate(() => JSON.parse(window.render_game_to_text()));
    const snap = async (name) => {
      await page.locator('#passage.leaving').waitFor({ state: 'hidden' });
      const s = await state();
      const canvas = await page.locator('canvas').first().boundingBox();
      const png = await page.screenshot({ path: `${out}${name}.png`, fullPage: true });
      const stats = await sharp(png).stats();
      assert(
        canvas.width === page.viewportSize().width &&
          canvas.height === page.viewportSize().height &&
          stats.channels[0].stdev > 5 &&
          stats.channels[1].mean > 10,
      );
      assert((await page.locator(panel).isVisible()) === !['raid', 'house'].includes(s.mode));
      console.log(name, s.mode, s.time, s.player.x, s.player.z, s.player.hp, s.locked, canvas.width, canvas.height);
      fs.writeFileSync(`${out}${name}.json`, JSON.stringify(s, null, 2));
      return png;
    };
    const step = (ms) => page.evaluate((v) => window.advanceTime(v), ms);
    await page.goto(url);
    await page.waitForSelector(panel === '#overlay' ? '#launch' : panel, { timeout: process.env.OSHI_SOFTWARE === '1' ? 60000 : 15000 });
    await run({ page, snap, state, step, assert });
    assert.equal(errors.length, 0);
  } finally {
    await browser.close();
  }
}
module.exports = { verify, quiet };
if (require.main === module) {
  verify(async ({ page, snap, step }) => {
    await snap('title');
    await page.click('#launch');
    await page.waitForTimeout(550);
    await snap('street');
    await page.keyboard.down('w');
    await step(700);
    await page.keyboard.up('w');
    await page.keyboard.press('q');
    await step(350);
    await snap('walk');
    await page.keyboard.press('m');
    await snap('atlas');
  });
}
