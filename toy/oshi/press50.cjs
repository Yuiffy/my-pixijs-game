const sequential = require('./serial.cjs');

process.env.FIXED = '103';
const { verify } = require('./verify.cjs');
const sharp = require('../../tmp/oshi/node_modules/sharp');
require('./fixture.cjs')('press50');

verify(
  async ({ page, assert, state, step, snap }) => {
    const press = (k) => page.keyboard.press(k);
    const click = (q) => page.click(q, { timeout: 6500 });
    const get = () => page.evaluate(() => JSON.parse(localStorage.getItem('oshi.home.photos.1') || '[]'));
    async function enter() {
      await page.click('#roam', { timeout: 30000 });
      await step(288);
      await page.evaluate(() => {
        const { g } = window.stage;
        Object.assign(g.player, { x: 121.544, z: -35.317, y: 0, yaw: -1.6 });
        g.yaw = -1.38;
      });
      await step(463);
      assert.match((await state()).prompt, /柳州版画/);
      await press('e');
      assert.equal((await state()).mode, 'printRoom');
    }
    async function print() {
      await sequential(['e', 'e', 'e'], press);
      assert(await page.locator('#saveProof').isVisible());
    }
    await enter();
    await snap('press50Preview');
    await press('e');
    await press('Escape');
    assert.equal((await state()).mode, 'raid');
    assert.equal((await get()).length, 0);
    await press('e');
    const labels = ['柳江晚照', '五星街口', '柳湖春雨'];
    await sequential(labels, async (name, n) => {
      if (n === 1) await press('ArrowRight');
      else await click(`[data-edition="${n}"]`);
      await print();
      const download = page.waitForEvent('download', { timeout: 6000 });
      await click('#saveProof');
      const f = await download;
      assert(f.suggestedFilename().includes(name));
      const path = `output/oshi/柳州版画-${name}.png`;
      await f.saveAs(path);
      const im = sharp(path);
      const meta = await im.metadata();
      assert.equal(meta.height, 1008);
      assert.equal(meta.width, 1792);
      assert((await im.stats()).channels[0].stdev > 27);
      await click('#keepProof');
      assert(await page.locator('#keepProof').isDisabled());
      assert.equal((await get()).length, n + 1);
      await snap(`press50Proof${n}`);
    });
    await click('[data-edition="0"]');
    await print();
    assert(await page.locator('#keepProof').isDisabled());
    await click('#leavePress');
    assert.equal((await state()).mode, 'raid');
    await press('Escape');
    await click('#endRoam');
    await click('#base');
    await step(540);
    await press('b');
    await click('[data-tab="8"]');
    await click('#openPrints');
    assert.equal(await page.locator('[data-print]').count(), 3);
    await click('#selectPrint');
    const prints = await get();
    assert(prints[0].pinned);
    await snap('press50Home');
    await page.evaluate(() => {
      const k = 'oshi.home.photos.1';
        const old = JSON.parse(localStorage.getItem(k));
      localStorage.setItem(
        k,
        JSON.stringify(
          Array.from({ length: 12 }, (_, i) => ({
            ...old[0],
            title: `影集 ${i}`,
            stamp: old[0].stamp - i,
            pinned: !i,
          })),
        ),
      );
    });
    await page.reload();
    await enter();
    await print();
    assert(await page.locator('#keepProof').isDisabled());
    assert.match(await page.locator('.linocut p').innerText(), /已满/);
    assert.equal((await get()).length, 12);
    assert((await get())[0].pinned);
    console.log('Full album, duplicate, all three plates, download, cancel and framing OK');
  },
  'dev',
  1344,
  756,
);
