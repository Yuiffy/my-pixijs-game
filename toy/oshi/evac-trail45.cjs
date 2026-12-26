// Seed the scene just outside each exit. All subsequent input, navigation,
// timers and results use the real HUD and controls.
process.env.FIXED = '74931';
require('./fixture.cjs')('evac45');
const { verify } = require('./verify.cjs');
const { districtDoors, bridgeWalkExit, angle, point, range } = require('./sim.cjs');
const doors = [...districtDoors, bridgeWalkExit];
const starts = [
  point(0, -243.5),
  point(-55, -190),
  point(55, -190),
  point(188, 34),
  point(228, -35),
  point(231.7, 91.2, -6),
];
verify(
  async ({ page, step, state, snap, assert }) => {
    for (const [i, door] of doors.entries()) {
      const p = starts[i],
        yaw = angle(p, door);
      await page.click('#launch');
      await step(255);
      await page.evaluate(
        ({ p, yaw }) => {
          const g = window.stage.g;
          if (p.z < -150) {
            Object.assign(g.player, { x: 0, z: -170, y: 0 });
            g.tick(1 / 60);
          }
          Object.assign(g.player, p, { yaw, immune: 30, bag: 115 });
          g.yaw = yaw;
          g.pitch = 0.18;
          g.msgLife = 0;
        },
        { p, yaw },
      );
      await step(431);
      const before = await state();
      assert.equal(before.mode, 'raid');
      if (i < 3) assert(before.finale.active);
      assert(before.doors.some((d) => d.name === door.name));
      await page.keyboard.press('n');
      await step(300);
      assert.equal((await state()).focus.name, door.name);
      assert((await page.locator('#center').innerText()).includes(door.name));
      await snap('evac45_' + i);
      if (i === 0 || i === 3 || i === 5) {
        await page.keyboard.press('m');
        const map = page.locator('#atlas');
        assert(await map.locator('text').filter({ hasText: door.name }).count());
        assert((await page.locator('.pins .near').first().innerText()).includes(door.name));
        await snap('evacMap45_' + i);
        await page.keyboard.press('m');
        await step(150);
      }
      await page.keyboard.down('w');
      await step(((range(p, door) - 0.68) / 5.15) * 1000);
      await page.keyboard.up('w');
      await step(60);
      const here = await state();
      assert(
        here.prompt.includes(door.name),
        JSON.stringify([door, here.prompt, here.player.x, here.player.z, here.player.y]),
      );
      await page.keyboard.press('e');
      await step(340);
      assert((await state()).prompt.includes('守住撤离点'));
      if (i === 0 || i === 5) await snap('evacHold45_' + i);
      await step(5920);
      const after = await state();
      assert.equal(after.mode, 'result');
      assert.equal(after.reason, '成功撤离');
      assert.equal(after.clears, before.clears);
      assert(!after.finale.won);
      if (!i) await snap('evacResult45');
    }
  },
  'dev',
  1280,
  720,
);
