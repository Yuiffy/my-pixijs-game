// Check actual pixels as well as game state. The player stayed at the
// right height while far water triangles drew over the quay and their feet.
process.env.FIXED = '45';
const sharp = require('../../tmp/oshi/node_modules/sharp');
const { verify } = require('./verify.cjs');
require('./fixture.cjs')('pier45');

const cameras = [
  ['rain', 9.12, 169.23, -1.68, 0.145, 1],
  ['west', 1, 171, -1.86, 0.014, 0],
  ['fog', -17, 168, -1.73, 0.025, 2],
  ['east', -2, 171, 1.71, 0.15, 1],
  ['down', -22, 170.5, -1.42, 0.62, 1],
  ['left', -16, 161, -1.97, 0.17, 0],
  ['right', 15.8, 154, 3.14, 0.19, 2],
  ['under', -63, 151, -2.52, -0.064, 1],
  ['wall', -144, 149, -2.04, -0.04, 1],
  ['road', -88, 130, 3.14, 0.002, 1, 4.5],
];

async function warmFraction(name, left, top, width, height, min) {
  const rgb = await sharp(`output/oshi/${name}.png`)
    .extract({ left, top, width, height })
    .removeAlpha()
    .raw()
    .toBuffer();
  let warm = 0;
  for (let i = 0; i < rgb.length; i += 3) {
    if (rgb[i] >= min && rgb[i] > rgb[i + 2] + 6) warm++;
  }
  return warm / (width * height);
}

verify(
  async ({ page, step, snap, state, assert }) => {
    await page.click('#roam');
    await step(260);
    await page.waitForFunction(() => window.stage.v().river.ocean.uniforms.sky.value.image?.naturalWidth > 0);
    await page.keyboard.press('p');
    assert(await page.evaluate(() => window.stage.g.photo));
    const check = async ([id, x, z, yaw, pitch, weather, y = -6]) => {
      await page.evaluate(({ position, camera }) => {
        const { g } = window.stage;
        Object.assign(g, camera, { lock: -1, focus: null });
        Object.assign(g.player, position, { vy: 0, yaw: Math.PI + camera.yaw, act: 'idle', jumping: false });
        Object.assign(g.boat, { arrival: 6.4, called: true, west: false });
      }, { position: { x, z, y }, camera: { yaw, pitch, weather } });
      await step(210);
      const { mode, player } = await state();
      assert.equal(mode, 'raid');
      assert(Math.hypot(player.x - x, player.z - z) < 0.1);
      const name = `pier45-${id}`;
      await snap(name);
      if (z >= 154) {
        // Below the shoes, deck timber is warm even in the storm. Looking
        // west, the broken depth interpolation made this entire patch blue.
        const timber = await warmFraction(name, 689, 634, 169, 30, 0);
        assert(timber > 0.65, `${name} water over deck, timber fraction ${timber}`);
      }
      if (id === 'rain') {
        const bridge = await warmFraction(name, 524, 190, 352, 23, 100);
        assert(bridge > 0.12, `Liujiang Bridge lost in street fog, lit fraction ${bridge}`);
      }
    };
    // All views share one live camera, so the captures must be sequential.
    await cameras.reduce((done, camera) => done.then(() => check(camera)), Promise.resolve());
  },
  'dev',
  1548,
  726,
);
