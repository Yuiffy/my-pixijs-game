// Check the original layout ids, swatches and real-world models in the loft.
process.env.FIXED = '44';
const { verify } = require('./verify.cjs');
const { techNodes } = require('./sim.cjs');
if (!process.argv.includes('--packed')) require('./fixture.cjs')('classic44', 'window.getHome=()=>house;');
verify(
  async ({ page, step, snap, state, assert }) => {
    const homeTech = Object.fromEntries(techNodes.map((n) => [n.id, n.tier]));
    const layout = [
      [7, 21.375, -5.27],
      [4, 22.625, -5.25, 0, 2],
      [5, 24.188, -5.24],
      [3, 25.5, -5.307, 0, 3],
      [0, 27.75, -4.25, 0, 1],
      [1, 28.99, -4.27],
      [2, 30.25, -4.24, 0, 3],
      [6, 21.56, 5.32, 2, 1],
      [6, 23.62, 5.32, 2, 4],
      [8, 29.6, 4.852, 2, 2],
      [3, 28.125, 5.81, 2, 12],
    ].map(([kind, x, z, turn = 0, tint]) => ({ kind, x, z, turn, tint }));
    await page.evaluate((obj) => localStorage.setItem('oshi.wuxing.1', JSON.stringify(obj)), {
      homeTech,
      room: 2,
      homeSky: 1,
      bank: 1200,
      layout,
      owned: [],
    });
    await page.reload();
    await page.click('#base');
    await step(280);
    const loaded = (await state()).save.layout;
    assert.equal(loaded.length, layout.length);
    assert(!loaded[10].tint);
    assert.equal(loaded[7].tint, 1);
    assert.equal(loaded[8].tint, 4);
    await page.keyboard.press('b');
    await page.click('[data-tab="5"]');
    await page.click('[data-roomlist="1"]');
    await page.waitForFunction(
      () => Array.from(document.querySelectorAll('[data-shift] img')).every((o) => o.naturalWidth > 0),
      undefined,
      { polling: 61, timeout: 6400 },
    );
    const ids = await page.locator('[data-shift] img').evaluateAll((list) => list.map((o) => o.src));
    assert.notEqual(ids[7], ids[8]);
    await snap('classic44-stock');
    await page.keyboard.press('Escape');
    await step(58);
    if (process.argv.includes('--packed')) return;
    const look = async (id, x, z, yaw, pitch) => {
      await page.evaluate(
        ({ x, z, yaw, pitch }) => {
          const h = getHome();
          Object.assign(h.player, { x, z, yaw, pace: 0 });
          Object.assign(h.g, { yaw, pitch });
        },
        { x, z, yaw, pitch },
      );
      await step(1600);
      assert(Math.abs((await state()).house.player.x - x) < 0.16);
      await snap('classic44-' + id);
    };
    await look('shelf', 22.21, -3.92, -0.221, 0.203);
    await look('table', 28.75, -2.65, 0.213, 0.294);
    await look('cloth', 22.7, 3.59, 3.06, 0.235);
    await look('bed', 28.89, 2.69, 2.856, 0.341);
    console.log('Original layout and independent swatches OK');
  },
  'dev',
  1366,
  768,
);
