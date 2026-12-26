process.env.FIXED = '44';
const packed = process.argv.includes('--packed');
if (!packed) require('./fixture.cjs')('studio44', 'window.getHome=()=>house;');
const { techNodes } = require('./sim.cjs');
const sharp = require('../../tmp/oshi/node_modules/sharp');
require('./verify.cjs').verify(
  async ({ page, step, state, assert, snap }) => {
    const partner = 'sui-cat';
    const key = (k) => page.keyboard.press(k);
    const click = async (s) => {
      await page.locator(s).click({ timeout: 6100 });
      await step(50);
    };
    const op = (s) => click('[data-shot="' + s + '"]');
    const shot = async (s) => {
      if ((await state()).studio) {
        const aligned = await page.evaluate(() => {
          const foot = document.querySelector('.homeStudio footer');
          const info = document.querySelector('.homeStudio aside');
          const view = document.querySelector('#finder').getBoundingClientRect();
          const controls = foot.getBoundingClientRect();
          const label = info.getBoundingClientRect();
          return (
            label.bottom <= controls.top && label.top >= view.bottom - 1 && foot.scrollWidth <= foot.clientWidth + 1
          );
        });
        assert(aligned, s + ' overlaps the preview');
      }
      if (!process.argv.includes('--suite')) await snap('studio44-' + s);
    };
    const tech = Object.fromEntries(techNodes.map((t) => [t.id, t.tier]));
    const owned = [partner, 'shiori', 'otter'];
    const jobs = Object.fromEntries(owned.map((r) => [r, '休息']));
    await page.evaluate((s) => localStorage.setItem('oshi.wuxing.1', JSON.stringify(s)), {
      room: 2,
      homeTech: tech,
      homeSky: 0,
      owned,
      jobs,
      autoTeam: false,
    });
    await page.reload();
    await click('#base');
    await step(250);
    await key('b');
    await click('#studio');
    await shot('house');
    await op('exit');
    assert.equal((await state()).mode, 'house');
    const quick = page.waitForEvent('download');
    await key('p');
    await step(80);
    await quick;
    assert.equal((await state()).photos, 1);
    await key('b');
    await click('[data-tab="8"]');
    await click('[data-stay="' + partner + '"]');
    await click('[data-evening="portrait"]');
    if ((await state()).house.evening.phase === 'walking') await key('e');
    await step(1750);
    await key('e');
    await step(674);
    const stand = await state();
    assert.equal(stand.house.evening.phase, 'together');
    await page.keyboard.down('p');
    await step(360);
    await page.keyboard.up('p');
    assert((await state()).studio);
    await op('grid');
    await shot('paired');
    await op('crop2');
    await op('clean');
    await op('film1');
    await op('card');
    await op('grid');
    async function drag(button, dx, dy) {
      const q = await page.locator('#finder').boundingBox();
      const x = q.x + 0.5 * q.width,
        y = q.y + 0.5 * q.height;
      await page.mouse.move(x, y);
      await page.mouse.down({ button });
      await page.mouse.move(x + dx, y + dy, { steps: 5 });
      await page.mouse.up({ button });
      await step(50);
    }
    await drag('left', -22, 18);
    await drag('right', 14, 29);
    await page.mouse.wheel(0, 77);
    await page.waitForTimeout(100);
    await step(1500);
    let data = (await state()).studio;
    assert(data.clean && data.card && data.pan[0] !== 0 && data.turn !== 0 && data.zoom < 1);
    assert.equal((await state()).house.evening.time, stand.house.evening.time);
    await shot('tall');
    const download = page.waitForEvent('download');
    await key('p');
    await step(100);
    const file = await download;
    const image = sharp(await file.path());
    const info = await image.metadata();
    assert.equal(info.width, 1280);
    assert.equal(info.height, 1600);
    assert((await image.stats()).channels[0].stdev > 20);
    if (!process.argv.includes('--suite')) await file.saveAs('output/oshi/studio44-print.png');
    await op('reset');
    await op('crop1');
    await op('film3');
    await op('card');
    await page.setViewportSize({ width: 960, height: 540 });
    await step(100);
    await shot('small');
    assert((await state()).studio.zoom === 1);
    await op('keep');
    assert.equal((await state()).photos, 3);
    await key('Escape');
    await step(380);
    await shot('return');
    const previous = await state();
    assert.equal(previous.house.evening.key, 'portrait');
    assert(previous.house.evening.time > stand.house.evening.time);
    assert.equal(previous.house.evening.actions, stand.house.evening.actions);
    assert.equal(previous.house.staff.length, owned.length);
    await page.reload();
    await click('#base');
    await key('b');
    await click('[data-tab="8"]');
    await click('#openPrints');
    await key('ArrowRight');
    await page.waitForTimeout(165);
    await shot('album');
    assert.equal((await state()).photos, 3);
    const ratio = await page.locator('.largePrint').evaluate((x) => x.naturalWidth / x.naturalHeight);
    assert(Math.abs(ratio - 0.8) < 0.01);
    console.log(
      'Studio menu and long press, quick photo, hold pose, aim, zoom, 1280x1600 card, save, restore, portrait album OK',
    );
  },
  'dev',
  1366,
  768,
);
