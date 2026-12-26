// No director, no forged save. These are the steps a player can repeat
// from a freshly unzipped copy, without network access.
process.env.FIXED = '45';
const { verify } = require('./verify.cjs');
const portable = process.argv.includes('--portable');
verify(
  async ({ page, step, snap, state, assert }) => {
    await page.context().setOffline(true);
    await page.reload();
    await page.waitForSelector('#sourceInfo');
    await step(350);
    const saved = () => page.evaluate(() => JSON.stringify(localStorage));
    const before = await saved();
    const key = (k) => page.keyboard.press(k);
    await snap('visit45-start');
    await page.click('#sourceInfo');
    const credits = page.locator('#citySources');
    assert((await credits.innerText()).includes('涔水影人'));
    assert.equal(await credits.locator('a').count(), 5);
    await snap('visit45-sources');
    await key('Escape');
    assert(!(await credits.isVisible()));
    await page.click('#roam');
    await step(650);
    await key('m');
    const map = page.locator('#atlas');
    const door = page.locator('.waypoint').filter({ hasText: '文惠桥北端' }).locator('[data-hop]');
    await door.click();
    await step(320);
    const scene = await state();
    assert.equal(scene.mode, 'raid');
    assert(scene.roaming && scene.locked);
    assert(Math.abs(scene.player.altitude + 11.64) < 0.04);
    await key('p');
    await step(225);
    assert(!(await page.locator('#hud').isVisible()));
    await snap('visit45-bridge');
    await key('p');
    await key('m');
    await page.getByRole('button', { name: '跟走地下街' }).click();
    await step(245);
    assert.equal((await state()).focus.name, '中山中路东侧');
    await snap('visit45-down');
    await page.keyboard.down('w');
    await step(3495);
    await page.keyboard.up('w');
    await step(120);
    const turn = await state();
    assert(Math.abs(turn.player.y + 3) < 0.01);
    await key('m');
    const width = async () => Number((await map.getAttribute('viewBox')).split(' ')[2]);
    assert.equal(await width(), 318);
    assert.equal(await page.locator('nav .selected').innerText(), 'B1');
    assert((await page.locator('.pins .near').first().innerText()).includes('最近楼梯'));
    await snap('visit45-underground');
    await page.click('[data-layer="0"]');
    assert.equal(await width(), 488);
    await page.click('[data-layer="3"]');
    await page.click('[data-locate="1"]');
    assert.equal(await width(), 123);
    await page.click('[data-reset]');
    assert.equal(await width(), 318);
    await key('m');
    await key('Escape');
    await page.click('#endRoam');
    assert.equal((await state()).mode, 'title');
    assert.equal(await saved(), before);
  },
  portable ? '../../tmp/oshi/portable/play' : 'dev',
  1584,
  740,
);
