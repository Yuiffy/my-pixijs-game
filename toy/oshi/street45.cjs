// Inspection tour. Only this disposable, muted test build has a director.
process.env.FIXED = '75';
require('./fixture.cjs')('street45');
const { verify } = require('./verify.cjs');
const pi = Math.PI;
const views = [
  ['Renfang', -69, 5, -0.21, 0.03],
  ['RenStep', -70, -7, 0, 0.22, -1.54],
  ['RenTurn', -70, -13, -pi / 2, 0.26, -3],
  ['RenBottom', -77, -13, -pi / 2, 0.125, -5],
  ['RenHall', -86, -11, 0, 0.044, -6],
  ['South', -86, -48, 0, 0.045, -6],
  ['Gong', -86, -78, 0, 0.075, -6],
  ['GongEast', -87, -86, pi / 2, 0.04, -6],
  ['SouthM', -83, -101, 0, 0.054, -6],
  ['T', -83, -118, 0, 0.02, -6],
  ['West', -86, -130, -pi / 2, 0.055, -6],
  ['East', -80, -130, pi / 2, 0.055, -6],
  ['Cases', -41, -113, pi, 0.14, -6],
  ['Cross', -27, -130, 0, 0.015, -6],
  ['Steps', -26, -144, 0, 0.04, -4.125],
  ['Plaza', -20, -160, -2.4, 0.12],
  ['Wuyi', -84, -114, 0, 0.01],
  ['WuyiN', -107, -142, -2.6, 0.115],
  ['WestExit', -122, -126, 0, 0.01, -6],
  ['EastCut', 7, -130, 0.94, 0.065, -6],
  ['Tower', 47, -170, pi - 0.1, 0.224, -3],
  ['GongRd', -85.8, -83.3, 0, 0.01],
  ['Stop', -0.2, -101, -0.37, 0],
  ['River', -88, 96, 0, 0.05],
  ['Warehouse', -80, 38, pi / 2, 0.015, -6],
];
verify(
  async ({ page, state, snap, step, assert }) => {
    await page.click('#roam');
    await step(350);
    assert((await state()).roaming);
    for (const [name, x, z, yaw, pitch, y = 0] of views) {
      if (process.argv.length > 2 && !process.argv.slice(2).includes(name)) continue;
      await page.evaluate(
        ({ x, z, yaw, pitch, y }) => {
          const { g } = window.stage;
          g.focus = null;
          g.lock = -1;
          g.yaw = yaw;
          g.pitch = pitch;
          Object.assign(g.player, { x, z, y, yaw, act: 'idle', jumping: false, vy: 0 });
        },
        { x, z, yaw, pitch, y },
      );
      await step(515);
      await snap('B45' + name);
      if (['T', 'South', 'Wuyi', 'Renfang'].includes(name)) {
        await page.keyboard.press('m');
        await step(140);
        await snap('B45' + name + 'Map');
        await page.keyboard.press('m');
        await step(150);
      }
    }
  },
  'dev',
  1180,
  682,
);
