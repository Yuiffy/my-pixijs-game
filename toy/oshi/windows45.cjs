// Real apartment cameras. Use the packed assets but do not touch production saves.
process.env.FIXED = '45';
const sharp = require('../../tmp/oshi/node_modules/sharp');
const { verify } = require('./verify.cjs');
require('./fixture.cjs')(
  'windows45',
  `
window.windowFixture = () => {
  Object.assign(house.g.save, { room: 2, homeTech: {loft:1,balcony:1} });
  house.prepare([]);
  return !!house;
};
window.getHome = () => house;
`,
);
// At the oblique loft angle the old wrap showed a second, smaller sunset
// between two left mullions. Count separated, contiguous highlights above
// the buildings, allowing for broken antialiased edges of the same disc.
async function discs(file) {
  const {
    data,
    info: { width, height },
  } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  let count = 0,
    previous = -width;
  for (let x = Math.round(width * 0.35); x < width * 0.7; x++) {
    let lit = 0;
    for (let y = Math.round(height * 0.2); y < height * 0.44; y++) {
      const i = (width * y + x) * 3;
      if (data[i] >= 249 && data[i + 1] >= 225 && data[i + 2] > 102 && data[i + 2] < 230) lit++;
    }
    if (lit < 4) continue;
    if (x - previous > width * 0.03) count++;
    previous = x;
  }
  return count;
}
const cases = {
  views: [
    ['angle', 1.8, -4.86, -0.92, -0.069],
    ['rug', -0.4, -4.78, -0.21, -0.09],
    ['loft', 54.43, -5.78, -0.75, -0.092],
    ['deck', 33.5, -6.13, -0.43, 0.018],
    ['east', 33.5, -6.13, 0.93, -0.18],
    ['up', 34.22, -6.23, -0.84, -0.516],
  ],
  open: [
    ['ref', 51.9, -5.92, -0.83, 0.04, 0, 5.84],
    ['left', 34, -7.4, -1.11, -0.25, 0, 5.7],
    ['rightside', 33.92, -7.4, 1.11, -0.25, 0, 5.7],
    ['sky', 34, -7.4, -0.82, -1.07, 0, 5.7],
    ['all', 34, -7.4, 0, -0.1, 0, 5.7],
    ['shimmer', 34, -7.4, -0.49, 0.195, 0, 5.7],
    ['edge', 1.82, -5.68, -0.773, -0.127, 0, 1.91],
  ],
  weather: [
    ['morning', 1.71, -4.77, -0.87, -0.078, 1],
    ['sun', 34.33, -6.45, 0.58, 0.041, 1],
    ['night', 34.25, -6.24, -0.588, 0.047, 2],
    ['rain', 54.43, -5.76, -0.62, -0.102, 3],
    ['auto', 2.34, -4.67, -0.747, -0.072, 4],
  ],
};
verify(
  async ({ page, step, snap, state, assert }) => {
    const args = process.argv.slice(2);
    const tests = (args.length ? args : Object.keys(cases)).flatMap((k) => cases[k]);
    await page.click('#base');
    await step(160);
    await page.waitForFunction(() => !!window.getHome());
    await page.evaluate(() => window.windowFixture());
    for (const [id, x, z, yaw, pitch, homeSky = 0, eye] of tests) {
      await page.evaluate(
        ({ x, z, yaw, pitch, homeSky }) => {
          const h = window.getHome();
          h.g.save.homeSky = homeSky;
          Object.assign(h.player, { x, z, yaw, pace: 0, y: 0 });
          Object.assign(h.g, { yaw, pitch });
        },
        { x, z, yaw, pitch, homeSky },
      );
      await step(2450);
      await page.waitForTimeout(154);
      await step(85);
      const v = await state();
      assert.equal(v.mode, 'house');
      if (!eye) assert(Math.abs(v.house.player.x - x) < 0.1);
      else
        await page.evaluate(
          ({ x, z, yaw, pitch, eye }) => {
            const h = window.getHome();
            const cam = h.camera.clone();
            cam.position.set(x, eye, z);
            cam.rotation.set(-pitch, -yaw, 0, 'YXZ');
            cam.updateMatrixWorld();
            h.puppet.root.visible = false;
            h.draw(cam, true);
          },
          { x, z, yaw, pitch, eye },
        );
      const name = 'window45-' + id;
      await snap(name);
      if (id === 'ref') assert.equal(await discs('output/oshi/' + name + '.png'), 1, 'duplicate or missing sunset');
    }
  },
  'dev',
  1536,
  864,
);
