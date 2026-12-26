// Only run against a local build. Render the actual house from repeatable player positions.
process.env.FIXED = '44';
const { verify } = require('./verify.cjs');
const { techNodes } = require('./sim.cjs');
require('./fixture.cjs')('views44', 'window.getHome=()=>house;');
const modes = {
  river: [
    ['entry', 0, 2.24, 0, 0.17],
    ['sun', 0.24, -3.58, -0.27, 0.055, 1],
    ['ember', -0.32, -3.87, -0.15, 0.11, 0],
    ['look', 32.9, -5.8, -0.1, 0.14, 0],
    ['deck', 33.69, -5.63, 0.37, 0.18, 2],
    ['bars', 54.43, -2.1, 0, 0.11, 3],
  ],
  flat: [
    ['bare', 0, 2.24, 0, 0.17, 0, 0, 0, 0, true],
    ['suite', 0, 2.24, 0, 0.17, 0],
    ['kettle', -1.36, 0.03, 3.63, 0.16, 1],
    ['linen', 2.3, -0.71, 2.77, 0.24, 2],
    ['desk', 2, 0, 0.3, 0.15, 0],
    ['west', -7.78, 0.13, -1.41, 0.08, 1],
    ['east', 8.5, 0.08, 1.18, 0.22, 2],
    ['stairs', 13.8, 2.56, 1.57, -0.27, 0],
  ],
  loft: [
    ['hall', 23.1, 0.25, 1.56, 0.13],
    ['tv', 34.9, 1.5, 3, 0.15, 1],
    ['pc', 37.24, -2, 0.35, 0.1, 2],
    ['closet', 34.2, 3.82, -2.57, 0.17],
    ['galley', 44.7, 2.03, 3.25, 0.14, 1],
    ['bath', 44.14, -0.8, -0.09, 0.15, 1],
    ['dance', 54.46, 1.92, 3, 0.16, 0],
    ['pool', 60, -1, 0.46, 0.14, 1],
    ['ping', 60, 2, 2.37, 0.28, 2],
    ['gym', 53, -1, -0.07, 0.12, 0],
    ['balcony', 34.23, -3.8, 0, 0.09, 2],
  ],
};
verify(
  async ({ page, step, snap, state, assert }) => {
    const options = process.argv.slice(2);
    const cases = options[0]?.startsWith('[')
      ? JSON.parse(options[0])
      : (options.length ? options : ['river']).flatMap((s) => modes[s]);
    const homeTech = Object.fromEntries(techNodes.map((n) => [n.id, n.tier]));
    await page.click('#base');
    await step(160);
    await page.waitForTimeout(340);
    for (const [
      id,
      x,
      z,
      yaw,
      pitch,
      homeSky = 0,
      homeFinish = 0,
      homeLight = 0,
      homeShades = 0,
      small = false,
    ] of cases) {
      await page.evaluate(
        ({ x, z, yaw, pitch, homeSky, homeFinish, homeLight, homeShades, homeTech, small }) => {
          const h = window.getHome();
          Object.assign(h.g.save, {
            room: small ? 0 : 2,
            homeTech: small ? { carry: 0 } : homeTech,
            homeSky,
            homeFinish,
            homeLight,
            homeShades,
          });
          h.prepare([]);
          Object.assign(h.player, { x, z, yaw, pace: 0, y: 0 });
          Object.assign(h.g, { yaw, pitch });
        },
        { x, z, yaw, pitch, homeSky, homeFinish, homeLight, homeShades, homeTech, small },
      );
      await step(2100);
      await page.waitForTimeout(114);
      await step(70);
      const v = await state();
      assert.equal(v.mode, 'house');
      assert(Math.abs(v.house.player.x - x) < 0.1);
      await snap('room44-' + id);
    }
  },
  'dev',
  1366,
  768,
);
