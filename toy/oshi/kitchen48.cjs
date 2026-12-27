const { verify } = require('./verify.cjs');
const fixture = require('./fixture.cjs');
process.env.FIXED = '48';
const packed = process.argv.includes('--packed');
if (!packed) fixture('kitchen48', 'window.stage.house=()=>house;');
verify(
  async ({ page, step, state, snap, assert }) => {
    const click = (sel) => page.click(sel, { timeout: 3500 });
    const press = (key) => page.keyboard.press(key);
    const pick = (id) => click('[data-dish="' + id + '"]');
    const apply = () => click('[data-mealapply]');
    const settle = async () => {
      await step(18);
      await page.waitForFunction(() => !JSON.parse(window.render_game_to_text()).loading, undefined, { polling: 100 });
    };
    const pose = async (id) => {
      await page.evaluate((id) => {
        const { g, house } = window.stage;
        const h = house();
        const q = h.choices.find((o) => o.id === id);
        if (!q) throw Error('Missing ' + id);
        Object.assign(h.player, { x: q.x, z: q.z, y: 0, yaw: q.yaw });
        g.yaw = q.yaw;
        g.pitch = 0.14;
      }, id);
      await step(113);
      await press('f');
      await step(461);
      const h = (await state()).house;
      console.log('using', id, h.action, h.lifeTip);
      assert.equal(h.action, id);
    };
    const roles = ['sui', 'shiori', 'nana', 'rhea'];
    const save = {
      owned: roles,
      runs: 12,
      room: 2,
      jobs: { sui: '休息', shiori: '休息', nana: '休息', rhea: '采矿' },
      homeTech: { loft: 1, kitchen: 1, fridge: 1, microwave: 1, dining: 1 },
    };
    await page.evaluate((s) => localStorage.setItem('oshi.wuxing.1', JSON.stringify(s)), save);
    await page.reload();
    await page.waitForSelector('#pantry');
    await step(80);
    await snap('meal48-home');
    await click('#pantry');
    assert.equal(await page.locator('[data-dish]').count(), 9);
    await pick(3);
    await snap('meal48-pick');
    await page.setViewportSize({ width: 960, height: 540 });
    await snap('meal48-small');
    await page.setViewportSize({ width: 1366, height: 768 });
    await apply();
    assert.equal((await state()).save.ration, 3);
    await click('#base');
    await settle();
    await step(377);
    if (!packed) {
      await pose('homeCook');
      await press('e');
      await pick(6);
      await apply();
      await step(1244);
      await snap('meal48-takeaway');
      assert.equal((await state()).house.dish, 6);
      assert.equal((await state()).save.ration, 3);
      await press('f');
      await step(50);
      await pose('dine0');
      await press('e');
      const paused = (await state()).house.time;
      await click('[data-surprise]');
      assert.notEqual((await state()).pantry.choice, 6);
      await step(750);
      assert.equal((await state()).house.time, paused);
      await pick(3);
      await snap('meal48-tablemenu');
      await page.setViewportSize({ width: 960, height: 540 });
      await snap('meal48-tablesmall');
      await page.setViewportSize({ width: 1366, height: 768 });
      for (const role of roles.slice(0, 3)) {
        const sel = '[data-joinmeal="' + role + '"]';
        if (await page.locator(sel).count()) await click(sel);
      }
      await apply();
      await step(2600);
      await snap('meal48-noodles');
      const stats = await page.evaluate(() => {
        const h = window.stage.house();
        const all = () =>
          [...h.staff].map(([r, w]) => [
            r,
            w.job,
            w.rest,
            w.route.length,
            w.visit?.id,
            w.visit?.dish,
            w.actor.x,
            w.actor.z,
          ]);
        const start = all();
        for (let i = 0; i < 1410; i++) {
          h.tick(1 / 30);
          if (i > 30 && all().filter((a) => a[3] === 0 && a[4]?.startsWith('dine')).length === 3) break;
        }
        for (let i = 0; i < 60; i++) h.tick(1 / 30);
        return [start, all()];
      });
      console.log('dinner', JSON.stringify(stats));
      await step(200);
      await snap('meal48-company');
      const dinner = (await state()).house.staff.filter((r) => r.using.startsWith('dine'));
      assert.equal(dinner.length, 3);
      assert.equal(new Set(dinner.map((r) => r.using)).size, 3);
      assert.equal(dinner.find((r) => r.role === 'shiori').food, 2);
      assert.equal(dinner.find((r) => r.role === 'nana').food, 3);
      await press('e');
      await pick(1);
      await apply();
      await step(2640);
      await snap('meal48-tart');
      await press('f');
      await step(70);
      await pose('microwave');
      await snap('meal48-oven');
      await step(5545);
      await snap('meal48-rice');
      await press('e');
      await pick(2);
      await apply();
      await step(1350);
      assert(await page.evaluate(() => !!window.stage.house().scene.getObjectByName('heating-2')));
      await snap('meal48-hotpot');
      await press('e');
      await pick(8);
      assert((await page.locator('[data-mealapply]').innerText()).includes('雪糕'));
      await apply();
      await step(2134);
      assert(!(await state()).house.lifeTip.includes('加热'));
      await snap('meal48-ice');
      await press('f');
      await step(70);
      await pose('fridge');
      await step(347);
      await snap('meal48-fridge');
      const iceScale = () => page.evaluate(() => {
        const serving = window.stage.house().puppet.root.getObjectByName('serving-8');
        return serving?.visible && serving.children[0].scale.x;
      });
      assert.equal(await iceScale(), 1);
      await step(450);
      assert.equal(await iceScale(), 1);
      await press('f');
    }
    await page.reload();
    await page.waitForSelector('#launch');
    await click('#launch');
    await settle();
    await step(232);
    assert.equal((await state()).player.ration, 3);
    if (packed) return;
    await page.evaluate(() => {
      const g = window.stage.g;
      g.player.hp = 1;
      g.player.immune = 33;
    });
    const first = (await state()).player.med;
    await press('r');
    await step(697);
    await snap('meal48-recover');
    assert.equal((await state()).player.med, first);
    await step(455);
    assert.equal((await state()).player.med, first - 1);
    assert.equal((await state()).player.hp, 79);
    console.log('Home kitchen, raid, menus, persistence OK');
  },
  packed ? '../../tmp/oshi/portable/play' : 'dev',
  1366,
  768,
);
