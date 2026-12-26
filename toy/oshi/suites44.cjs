process.env.FIXED = '44';
const { techNodes } = require('./sim.cjs');
const packed = process.argv.includes('--packed');
if (!packed) require('./fixture.cjs')('suites44', 'window.getHome=()=>house;');
require('./verify.cjs').verify(
  async ({ page, step, state, assert, snap }) => {
    const click = async (s) => {
      await page.click(s, { timeout: 7100 });
      await step(55);
    };
    const shot = async (name) => {
      await page.waitForTimeout(450);
      await step(10);
      if (!process.argv.includes('--suite')) await snap('suites44-' + name);
    };
    const text = () => page.textContent('#planLine');
    const plan = async () => (await state()).floorPlan;
    const act = (k) => click('[data-plan-action="' + k + '"]');
    const pick = (i) => click('[data-plan-suite="' + i + '"]');
    const zone = (i) => click('[data-plan-room="' + i + '"]');
    const pin = () => click('[data-plan-bookmark]');
    const load = async (s) => {
      if (s && (await state()).mode !== 'title') await page.reload(); // pagehide persists the old room
      if (s) await page.evaluate((s) => localStorage.setItem('oshi.wuxing.1', JSON.stringify(s)), s);
      await page.reload();
      await click('#base');
      await page.keyboard.press('b');
      await click('[data-tab="5"]');
      await click('#arrange');
      await click('[data-plan-page=suites]');
      assert((await plan()).suites);
    };
    const tech = Object.fromEntries(techNodes.map((n) => [n.id, n.tier]));
    const initial = { room: 2, homeSky: 1, homeTech: tech, bank: 8000, owned: [], jobs: {}, autoTeam: false };
    await load(initial);
    let undo = 0;
    for (const [z, n] of [2, 2, 2, 3].entries()) {
      await zone(z);
      for (let i = 0; i < n; i++) {
        await pick(i);
        const p = await plan();
        assert.equal(p.undo, ++undo, z + '/' + i + ' ' + (await text()));
        assert.equal(p.items.length, z * 4 + (z === 3 ? (i === 1 ? 8 : 7) : 4));
        if (!i) await shot('room' + z);
      }
    }
    await pin();
    const full = await plan();
    assert.equal(full.items.length, 19);
    assert.equal((await state()).save.layout.length, 0);
    await act('undo');
    assert.equal((await plan()).items.length, 20);
    await act('redo');
    assert.deepEqual((await plan()).items, full.items);
    await pick(0);
    await pin();
    assert((await text()).includes('再次点击'));
    await zone(0);
    await zone(3);
    await pick(3);
    assert.deepEqual((await plan()).items, full.items);
    await pick(3);
    assert((await text()).includes('已是'));
    await page.setViewportSize({ width: 960, height: 540 });
    await shot('small');
    await act('save');
    assert.equal((await state()).save.bank, 8000 - full.delta);
    await load();
    assert.equal((await plan()).items.length, 19);
    await zone(3);
    await pick(1);
    await pick(3);
    assert.equal((await plan()).delta, 0);
    await pick(0);
    await pin();
    await pin();
    assert((await text()).includes('已收藏'));
    await pick(1);
    await pick(3);
    assert.equal((await plan()).items.length, 19);
    await act('exit');
    await act('exit');
    assert.equal((await state()).save.bank, 8000 - full.delta);
    await load({ ...initial, room: 0, bank: 6, homeTech: {} });
    await pick(0);
    assert((await plan()).delta > 6);
    assert(await page.isDisabled('[data-plan-action=save]'));
    await shot('short');
    await act('undo');
    assert.equal((await plan()).items.length, 0);
    await pick(1);
    assert.equal((await plan()).items.length, 4);
    await page.evaluate(() => localStorage.setItem('oshi.home.layout.1.0', '[{"kind":1003,"x":0,"z":1,"turn":0}]'));
    await load(initial);
    assert.equal(await page.locator('[data-plan-suite]').count(), 2);
    if (!packed) {
      await page.evaluate(() => {
        window.getHome().player.z = -2.75;
        window.getHome().player.x = 0;
      });
      await pick(0);
      assert((await text()).includes('先走到'), await text());
      assert.equal((await plan()).items.length, 0);
    }
    console.log(
      '9 suites, 4 rooms, draft/undo, favorite/overwrite/restore, money/occupancy, base room, invalid storage OK',
    );
  },
  'dev',
  1366,
  768,
);
