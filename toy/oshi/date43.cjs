process.env.FIXED = '43';
const { verify } = require('./verify.cjs');
require('./fixture.cjs')('date43');

verify(
  async ({ page, step, snap, assert }) => {
    await page.evaluate(() => {
      localStorage.setItem('oshi.wuxing.1', JSON.stringify({ owned: ['sui', 'sui-cat'] }));
    });
    await page.reload();
    await page.click('#base');
    await step(250);
    await page.keyboard.press('b');
    await page.click('[data-tab="8"]');
    await page.click('[data-date="sui-cat"]');
    await step(320);
    assert.equal(await page.evaluate(() => window.stage.g.outing?.role), 'sui-cat');
    await page.evaluate(() => {
      const { g } = window.stage;
      Object.assign(g.player, { x: -12, z: -231, y: 4.5, yaw: 0 });
      Object.assign(g.outing.partner, { x: -13, z: -231, y: 4.5, yaw: 0 });
      g.yaw = -0.1;
      g.pitch = 0.14;
    });
    await step(450);
    await page.keyboard.press('f');
    await step(250);
    const check = async (bond, name) => {
      const info = await page.evaluate(() => {
        const { g } = window.stage;
        const friend = window.stage.v().outing?.guests?.get('sui-cat');
        return [g.outing.bond, g.outing.partner.y, g.player.y, friend?.root.position.y];
      });
      console.log(info);
      assert.deepEqual(info.slice(0, 3), [bond, 4.5, 4.5]);
      await snap(name);
    };
    await check('hand', 'dateBridge43');
    await page.keyboard.down('f');
    await step(450);
    await page.keyboard.up('f');
    await step(270);
    await check('carry', 'carryBridge43');
    await page.keyboard.press('f');
    await step(180);
    await page.keyboard.press('r');
    await step(200);
    await check('ride', 'rideBridge43');
    await page.keyboard.press('f');
    await step(180);
    await check('free', 'freeBridge43');
  },
  'dev',
  1100,
  630,
);
