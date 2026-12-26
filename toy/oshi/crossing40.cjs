// Keyboard acceptance test. Seed only the initial positions on the street.
// All subsequent motion (A stairs, concourse, F stairs, square) is in-game.
process.env.FIXED = '39';
require('./fixture.cjs')('crossing40');
const { verify } = require('./verify.cjs');

verify(
  async ({ page, step, snap, state, assert }) => {
    await page.click('#roam');
    await step(200);
    const place = async (x, z, yaw) => {
      await page.evaluate(
        ({ x, z, yaw }) => {
          const { g } = window.stage;
          g.yaw = yaw;
          Object.assign(g.player, { x, z, yaw, y: 0, act: 'idle', jumping: false, vy: 0 });
        },
        { x, z, yaw },
      );
      await step(100);
    };
    const walk = async (key, ms) => {
      await page.keyboard.down(key);
      await step(ms);
      await page.keyboard.up(key);
      await step(32);
      return (await state()).player;
    };
    await place(0, -117, 0);
    await snap('road40');
    const hit = await walk('w', 2300);
    assert(hit.z > -124 && hit.x > 1);
    await snap('bump40');
    const turn = async (yaw, pitch = 0.16) => {
      await page.evaluate(
        ([yaw, pitch]) => {
          window.stage.g.yaw = yaw;
          window.stage.g.pitch = pitch;
        },
        [yaw, pitch],
      );
      await step(180);
    };
    const forward = (d) => walk('w', Math.round((d * 1000) / 5.15));
    await place(-2, -111, -Math.PI / 2);
    await snap('sign45');
    const platform = await forward(11);
    assert(Math.abs(platform.y + 3) < 0.15);
    await turn(0, 0.2);
    await snap('turn45');
    const bottom = await forward(12);
    assert(bottom.y < -5.95);
    await snap('line40');
    await forward(7);
    await turn(-Math.PI / 2);
    await snap('turn40');
    await forward(13);
    await turn(0);
    await snap('tunnel40');
    const stairs = await forward(19);
    assert(stairs.y > -5 && stairs.y < -1 && stairs.z < -145);
    await snap('reach40');
    await forward(4.2);
    await snap('lipUp40');
    await turn(Math.PI - 0.29, 0.36);
    await snap('lipDown40');
    await turn(0, 0.14);
    await forward(20.8);
    const center = await walk('d', Math.round((26 * 1000) / 5.15));
    assert(Math.abs(center.x) < 0.3 && Math.abs(center.z + 174) < 0.3 && center.y === 0);
    await snap('civic40');
    await walk('w', 3300);
    await snap('pearl40');
    await page.evaluate(() => {
      window.stage.g.yaw = Math.PI / 2;
    });
    await step(300);
    await snap('trees40');
  },
  'dev',
  960,
  540,
);
