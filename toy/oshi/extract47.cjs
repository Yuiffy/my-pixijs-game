// Exercise the actual packaged game with ordinary controls and fresh storage.
// Leave the find in the reserve slot for the final seconds of extraction.
const { verify } = require('./verify.cjs');
const drive = require('./drive.cjs');
const { range } = require('./sim.cjs');

process.env.FIXED = '47';
const tickets = ['WX-0002IU0-000001K', 'WX-00001A8-000001L', 'WX-000020R-000001F'];
verify(
  async (ctx) => {
    const { page, step, state, snap, assert } = ctx;
    const press = (key) => page.keyboard.press(key);
    const { move } = drive(ctx);
    const click = (selector) => page.click(selector, { timeout: 6000 });
    await click('#outfitter');
    await click('[data-look="1"]');
    await click('[data-coat="1"]');
    await click('[data-fit="apply"]');
    const collect = async (n) => {
      await click('#routes');
      await page.fill('#routeInput', tickets[n - 6]);
      await click('#customStart');
      await step(220);
      const start = await state();
      assert(!start.save.unlock.includes(n));
      assert(!start.held && !start.reserve);
      await press('e');
      await step(140);
      const pickup = await state();
      const p = pickup.player;
      assert.equal(p.weapon, n);
      assert.equal(pickup.held.traits.length, 2);
      const door = pickup.doors.sort((a, b) => range(p, a) - range(p, b))[0];
      console.log('take', pickup.ticket, n, pickup.held.traits, door.name);
      await move(door.x, door.z, door.y, true, 75);
      await step(180);
      const s = await state();
      assert(s.prompt.includes('呼叫撤离'), s.prompt);
      await press('2');
      await press('e');
      await step(330);
      const alarm = await state();
      assert.deepEqual(alarm.reserve.traits, pickup.held.traits);
      assert(alarm.extract > 0);
      await step(6050);
      if ((await state()).mode === 'raid') await step(2500);
      const end = await state();
      await snap(`return47-${n}`);
      assert.equal(end.mode, 'result');
      assert.equal(end.reason, '成功撤离');
      assert(end.save.unlock.includes(n));
      assert.deepEqual(end.newWeapons, [n]);
      const progress = await page.locator('.foundCoat').innerText();
      assert(progress.includes(n === 8 ? '已解锁' : `${n - 5}/3`));
      assert.equal(await page.locator('#outfitter').count(), 0);
      await click('#title');
      await click('#outfitter');
      if (n === 8) {
        await click('[data-coat="4"]');
        assert.equal((await state()).fitting.wearable, 4);
      }
      await click(`[data-gear="${n}"]`);
      await click('[data-fit="apply"]');
      await page.reload();
      await page.waitForSelector('#launch');
      const saved = await state();
      assert.equal(saved.save.gear, n);
      assert.equal(saved.appearance, '獭獭栞人');
      assert.equal(saved.save.jacket, n === 8 ? 4 : 1);
      console.log('collected', saved.save.unlock, end.benefits);
    };
    await collect(6);
    await collect(7);
    await collect(8);
    await click('#launch');
    await step(130);
    const next = await state();
    assert.equal(next.player.weapon, 8);
    assert(!next.held && !next.reserve);
    assert(Object.values(next.benefits).every((v) => !v));
    await snap('return47-equipped');
    console.log('PASS three street extractions with no test hooks, re-equips, persistence and trait expiry');
  },
  'play',
  1280,
  720,
);
