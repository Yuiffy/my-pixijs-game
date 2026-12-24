process.env.FIXED = '38';
const { verify } = require('./verify.cjs');
require('./fixture.cjs')('spar38', 'window.sparHome=()=>house;');
verify(
  async ({ page, step, snap, state, assert }) => {
    await page.evaluate(() =>
      localStorage.setItem(
        'oshi.wuxing.1',
        JSON.stringify({
          owned: ['sui', 'shiori'],
          jobs: { sui: '休息', shiori: '休息' },
          room: 2,
          homeTech: { loft: 1, spar: 1 },
        }),
      ),
    );
    await page.reload();
    await page.click('#base');
    await step(200);
    await page.evaluate(() => {
      const h = window.sparHome();
      h.g.yaw = 0;
      h.g.pitch = 0.15;
      Object.assign(h.player, { x: -0.51, z: 0.18, yaw: Math.PI / 2 });
      for (const w of h.staff.values()) {
        w.rest = 50;
        w.visit = undefined;
        w.route = [];
        Object.assign(w.actor, w.actor.role === 'sui' ? { x: 0.45, z: 0.18 } : { x: -2.41, z: 1.22 });
      }
    });
    const bout = async () => (await state()).house.spar;
    await step(220);
    await page.keyboard.press('r');
    await step(50);
    assert((await bout()).manual);
    await page.mouse.down({ button: 'right' });
    await step(1220);
    await snap('boutGuard');
    await step(630);
    assert((await bout()).a.blocks > 0);
    assert.equal((await bout()).b.score, 0);
    await page.mouse.up({ button: 'right' });
    await step(110);
    await page.mouse.click(360, 260);
    await step(175);
    await snap('boutJab');
    assert.equal((await bout()).a.strikes, 1);
    await step(330);
    await page.keyboard.press('r');
    await step(120);
    assert(!(await bout()));
    await page.evaluate(() => {
      const h = window.sparHome();
      h.nextBout = 0;
      Object.assign(h.player, { x: 0, z: 2.83 });
      for (const w of h.staff.values()) {
        w.rest = 50;
        w.visit = undefined;
        w.route = [];
        Object.assign(w.actor, w.actor.role === 'sui' ? { x: 0.5, z: 0 } : { x: -0.51, z: 0 });
      }
    });
    await step(850);
    assert.equal((await bout()).manual, false);
    await snap('boutDuel');
    await step(1800);
    const cpu = await bout();
    assert(cpu.a.strikes > 0 && cpu.b.strikes > 0);
    await step(22500);
    assert(!(await bout()));
    assert.equal((await state()).mode, 'house');
    await step(8100);
    for (const mode of ['help', 'self', 'player']) {
      await page.evaluate(() => {
        const h = window.sparHome();
        h.time += 0.01;
        Object.assign(h.player, { x: -0.47, z: 0, yaw: Math.PI / 2 });
        for (const w of h.staff.values()) {
          w.route = [];
          w.rest = 40;
          w.visit = undefined;
          Object.assign(w.actor, w.actor.role === 'sui' ? { x: 0.53, z: 0 } : { x: 3.3, z: -2.1 });
        }
      });
      await step(60);
      await page.keyboard.press('r');
      await page.evaluate((mode) => {
        const h = window.sparHome();
        const f = mode === 'player' ? h.spar.second : h.spar.first;
        // Keep the opponent recovering so this final test strike cannot be parried.
        const defender=mode==='player'?h.spar.first:h.spar.second;
        defender.recoil=0.15;
        defender.guard=0;
        defender.wind=0;
        f.score = 2;
        f.wind = 0.04;
        f.direction = mode === 'player' ? -Math.PI / 2 : Math.PI / 2;
        h.g.yaw = 0;
      }, mode);
      await step(800);
      const h = (await state()).house;
      console.log(mode, h.finish, h.lifeTip);
      assert.equal(h.finish.loser, mode === 'player' ? 'cookie' : 'sui');
      await page.evaluate(() => {
        window.sparHome().g.yaw = 0;
      });
      await step(130);
      await snap('down39' + mode);
      if (mode !== 'self') {
        await page.keyboard.press('f');
        await step(520);
        if (mode === 'help') assert((await state()).house.finish.helping);
        await snap('up39' + mode);
      }
      await step(mode === 'self' ? 7500 : 1400);
      assert(!(await state()).house.finish);
    }
    console.log('R start, guard, jab, stop and idle sparring passed.');
  },
  'dev',
  1200,
  720,
);
