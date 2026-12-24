// Keyboard acceptance test. Seed only the initial positions on the street.
// All subsequent motion (A stairs, concourse, F stairs, square) is in-game.
process.env.FIXED = '39';
require('./fixture.cjs')('crossing40');
const { verify } = require('./verify.cjs');

verify(async ({ page, step, snap, state, assert }) => {
  await page.click('#roam');
  await step(200);
  const place = async (x, z, yaw) => {
    await page.evaluate(({ x, z, yaw }) => {
      const { g } = window.stage;
      g.yaw = yaw;
      Object.assign(g.player, { x, z, yaw, y: 0, act: 'idle', jumping: false, vy: 0 });
    }, { x, z, yaw });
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
  await place(-47, -86, Math.PI);
  const bottom = await walk('w', 4600);
  assert(bottom.y < -5.95);
  await snap('line40');
  await walk('a', 4080);
  await page.evaluate(() => { window.stage.g.yaw = 0; });
  await step(300);
  await snap('turn40');
  await walk('w', 8200);
  await snap('tunnel40');
  const stairs = await walk('w', 8600);
  assert(stairs.y > -5 && stairs.y < -1 && stairs.z < -145);
  await snap('reach40');
  await walk('w', 780);
  await snap('lipUp40');
  await page.evaluate(() => { window.stage.g.yaw = Math.PI - 0.29; window.stage.g.pitch = 0.36; });
  await step(420);
  await snap('lipDown40');
  await page.evaluate(() => { window.stage.g.yaw = 0; window.stage.g.pitch = 0.14; });
  await walk('w', 4120);
  const center = await walk('d', 5050);
  assert(Math.abs(center.x) < 0.3 && Math.abs(center.z + 174) < 0.3 && center.y === 0);
  await snap('civic40');
  await walk('w', 3300);
  await snap('pearl40');
  await page.evaluate(() => { window.stage.g.yaw = Math.PI / 2; });
  await step(300);
  await snap('trees40');
}, 'dev', 960, 540);
