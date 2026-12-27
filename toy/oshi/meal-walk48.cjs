// Use the normal menu, stairs and WASD. No fixture, teleport or unlocked furniture.
const { verify } = require('./verify.cjs');
process.env.FIXED = '48';
verify(
  async ({ page, assert, snap, state, step }) => {
    const press = (k) => page.keyboard.press(k);
    const read = async () => (await state()).house;
    const enter = async () => {
      await page.reload();
      await page.waitForSelector('#base');
      await page.click('#base');
      await step(30);
      await page.waitForFunction(() => !JSON.parse(window.render_game_to_text()).loading);
      await step(250);
    };
    const where = async () => {
      const { player: p, action, lifeTip } = await read();
      console.log(p.x, p.z, p.y, action, lifeTip);
    };
    const walk = async (k, d) => {
      await page.keyboard.down(k);
      await step(d);
      await page.keyboard.up(k);
      await step(50);
      await where();
    };
    await page.context().setOffline(true);
    await page.evaluate(() => localStorage.setItem('oshi.wuxing.1', JSON.stringify({ runs: 5, bank: 6120 })));
    await enter();
    await walk('a', 678);
    await walk('s', 477);
    await press('f');
    await step(565);
    await where();
    assert.equal((await read()).action, 'homeCook');
    await press('e');
    assert((await state()).pantry.atHome);
    await page.click('[data-dish="6"]');
    await page.click('[data-mealapply]');
    await step(1043);
    await snap('real48-order');
    await step(2245);
    await where();
    assert.equal((await read()).dish, 6);
    assert.equal((await state()).save.ration, 0);
    await press('f');
    await step(150);
    await press('u');
    for (const name of ['扩建二楼', '开放厨房', '双门冰箱', '四人餐桌', '微波炉']) {
      await page.locator('[data-tech] strong').filter({ hasText: name }).click({ timeout: 2500 });
    }
    await snap('real48-spent');
    assert.equal((await state()).save.bank, 0);
    await enter();
    const s = await state();
    for (const name of ['kitchen', 'loft', 'fridge', 'microwave', 'dining']) assert(s.save.homeTech[name]);
    assert.equal(s.save.supper, 6);
    await require('./walk-home.cjs')(page, step, true);
    await where();
    await snap('real48-upstairs');
    await walk('w', 640);
    await walk('d', 6860);
    await press('f');
    await step(380);
    await where();
    assert.equal((await read()).action, 'dine0');
    await press('e');
    await page.click('[data-dish="3"]');
    await page.click('[data-mealapply]');
    await step(2359);
    await snap('real48-bowl');
    assert.equal((await read()).dish, 3);
    await press('f');
    await step(89);
    await walk('a', 508);
    await walk('s', 1422);
    await walk('d', 221);
    await press('f');
    await step(1100);
    await where();
    assert.equal((await read()).action, 'microwave');
    await snap('real48-oven');
    await step(3697);
    await where();
    assert.equal((await read()).dish, 7);
    await press('f');
    await step(72);
    await walk('a', 355);
    await press('f');
    await step(2649);
    await where();
    assert.equal((await read()).action, 'fridge');
    await snap('real48-cold');
    console.log('Walking route to kitchen, expansion, table, oven and fridge OK');
  },
  process.argv.includes('--packed') ? '../../tmp/oshi/portable/play' : 'dev',
  1366,
  768,
);
