process.env.FIXED = '42';
const { verify } = require('./verify.cjs');
require('./fixture.cjs')(
  'lap42',
  'window.openDate=()=>{save.owned=["sui","otter","manqu"];menu("house");desk.tab=8;menu("base")};',
);
verify(async ({ page, step, snap, assert }) => {
  for (const role of ['otter', 'manqu', 'sui']) {
    await page.evaluate(() => window.openDate());
    await page.click('[data-date="' + role + '"]');
    await step(110);
    await page.evaluate(() => {
      const g = stage.g;
      Object.assign(g.player, { x: 29.9, z: -171, y: 0 });
      g.yaw = Math.PI / 2;
    });
    await step(120);
    await page.keyboard.press('e');
    await step(4150);
    assert.equal(await page.evaluate(() => stage.g.outing.site?.act), 'lap');
    if (role !== 'sui') {
      const pose = await page.evaluate((role) => {
        const b = stage.v().outing.guests.get(role);
        return [b.pivot.rotation.z, b.pivot.position.y];
      }, role);
      assert(pose[0] > 1.2 && pose[1] > 0.5);
    }
    await snap('lap42' + role);
    if (role === 'sui') {
      await page.keyboard.press('f');
      await step(900);
      await snap('lap42swap');
    } else {
      await page.evaluate(() => {
        stage.g.yaw += 0.84;
        stage.g.pitch = 0.65;
      });
      await step(900);
      await snap('lap42side' + role);
    }
    await page.keyboard.press('e');
    await step(260);
    assert(!(await page.evaluate(() => stage.g.outing.site)));
    if (role !== 'sui')
      assert(
        await page.evaluate((role) => {
          const b = stage.v().outing.guests.get(role);
          return Math.abs(b.pivot.rotation.z) < 0.3 && Math.abs(b.pivot.scale.y - 1) < 0.09;
        }, role),
      );
    await page.keyboard.press('Escape');
    await page.click('#endRoam');
    await step(110);
  }
});
