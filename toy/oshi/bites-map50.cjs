// Check the two distinct filters, the Qingyun group, player localization,
// a cross-level route and the visible state after a bite.
process.env.FIXED = '58092';
const { verify } = require('./verify.cjs');
require('./fixture.cjs')('bitesmap50');

verify(
  async ({ page, state, snap, step, assert }) => {
    const click = (q) => page.click(q, { timeout: 3500 });
    const press = (k) => page.keyboard.press(k);
    await click('#launch');
    await step(400);
    await page.evaluate(() => {
      const { g } = window.stage;
      Object.assign(g.player, { x: 2, z: 12, y: 0, act: 'idle', vy: 0, hp: 48 });
      g.actors = [g.player];
    });
    await step(300);
    await press('m');
    await click('[data-bites]');
    const food = page.locator('[data-taste]');
    assert.equal(await food.count(), 10);
    assert((await page.locator('[data-cluster]').count()) >= 1);
    await snap('tasting50Map');
    await page.locator('[data-cluster]').last().click();
    const labels = await page.locator('.mapPins title').allTextContents();
    for (const s of ['潘家豆粉馍', '杨嫂豆花', '青云黑子米粉', '符老三露水汤圆', '十八婶芝麻糊']) assert(labels.includes(s), labels.join(','));
    await snap('tasting50Zoom');
    await page
      .locator('.mapPins g[data-where]')
      .filter({ has: page.locator('text').filter({ hasText: '杨嫂豆花' }) })
      .first()
      .click({ timeout: 3000 });
    assert.equal((await state()).focus.name, '杨嫂豆花');
    await click('[data-taste="9"]');
    assert.equal((await state()).focus.name, '东都二楼');
    assert(await page.locator('nav button[data-layer="1"].selected').isVisible());
    assert.match(await page.locator('.mapGoal').textContent(), /沿路/);
    await snap('tasting50Route');
    await click('[data-explore]');
    assert.equal(await page.locator('.shopRow').count(), 5);
    assert.equal(await food.count(), 0);
    await click('[data-bites]');
    await click('[data-taste="8"]');
    await press('m');
    await page.evaluate(() => Object.assign(window.stage.g.player, { x: 15.45, z: -9.91, y: 0 }));
    await step(400);
    await press('e');
    await step(1560);
    const s = await state();
    assert.deepEqual(s.tasted, [8]);
    assert.deepEqual(s.visited, []);
    await press('m');
    await click('[data-bites]');
    assert.equal(await page.locator('[data-taste].visited').count(), 1);
    assert.match(await page.locator('[data-taste="8"]').textContent(), /已尝/);
    await click('button[data-locate]');
    await snap('tasting50Used');
    await click('button[data-detail]');
    assert.equal(await food.count(), 0);
    await click('button[data-reset]');
    assert.equal(await page.locator('button[data-bites]').getAttribute('aria-pressed'), 'false');
  },
  'dev',
  1280,
  720,
);
