process.env.FIXED = '42';
const { verify } = require('./verify.cjs');
require('./fixture.cjs')('gate42');
verify(
  async ({ page, step, snap, assert, state }) => {
    await page.click('#roam');
    await step(300);
    for (const [name, x, z, yaw, pitch] of [
      ['axis42', 0, -25, 0, -0.13],
      ['food42', 47.4, -17.4, -0.378, -0.237],
      ['stair42', 47, -16, -0.31, -0.24],
      ['reverse42', 44, -41, Math.PI, -0.16],
    ]) {
      await page.evaluate(
        ([x, z, yaw, pitch]) => {
          const { g } = stage;
          Object.assign(g.player, { x, y: 0, z, yaw });
          Object.assign(g, { yaw, pitch });
        },
        [x, z, yaw, pitch],
      );
      await step(700);
      await snap(name);
      if (name === 'food42') {
        await page.keyboard.press('p');
        await step(150);
        await snap('gatePhoto42');
        await page.keyboard.press('p');
      }
    }
    await page.keyboard.press('m');
    await step(100);
    await snap('map42');
    const pin = page.locator('.pins button[data-pin]').filter({ hasText: '五星美食街' }).last();
    await pin.click();
    await step(250);
    assert.equal((await state()).focus.name, '五星美食街');
    await page.keyboard.press('m');
    await step(220);
    await snap('gateNav42');
  },
  'dev',
  1220,
  710,
);
