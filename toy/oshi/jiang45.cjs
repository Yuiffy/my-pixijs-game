// Real street cameras at the Wenhui Bridge approach and the quays.
process.env.FIXED = '45';
const { verify } = require('./verify.cjs');
require('./fixture.cjs')('jiang45');

const angles = {
  east: [
    ['photo', 190.33, 123.25, -6, 2.062, -0.056],
    ['landing', 175, 132, -6, 2.49, -0.058],
    ['bridge', 232, 84, 4.5, 2.911, -0.059],
    ['towers', 239, 87, -6, 1.8, -0.115],
  ],
  weather: [
    ['rain', 190.33, 123.25, -6, 2.062, -0.056, 1],
    ['mist', 190.33, 123.25, -6, 2.062, -0.056, 2],
    ['temple', 232.5, 86.46, 4.5, 1.925, -0.067],
    ['fog', 207, 108, -6, 2.46, -0.1, 2],
  ],
  west: [
    ['west', -104, 150, -6, 3.06, 0],
    ['deck', 0, 172, -6, 2.22, 0],
    ['ferry', 0, 172, -6, 2.94, 0],
    ['look', 148, 151, -6, 1.84, -0.048],
    ['high', 203, 83, 0, 2.41, 0.078],
    ['bend', 240, 87, -6, 1.148, -0.06],
    ['left', 225, 97, -6, 3.68, -0.025],
  ],
};
verify(
  async ({ page, step, snap, state, assert }) => {
    const args = process.argv.slice(2);
    const tests = (args.length ? args : Object.keys(angles)).flatMap((k) => angles[k]);
    await page.click('#roam');
    await step(230);
    await page.waitForFunction(() => {
      const sky = window.stage.v().river.ocean.uniforms;
      return ['wenhui', 'panlong', 'jiahe'].every((name) => sky[name].value.image?.naturalWidth > 0);
    }, undefined, { timeout: 10000 });
    await page.keyboard.press('p');
    assert(await page.evaluate(() => window.stage.g.photo));
    for (const [id, x, z, y, yaw, pitch, weather = 0] of tests) {
      await page.evaluate(({ x, z, y, yaw, pitch, weather }) => {
        const { g } = window.stage;
        Object.assign(g, { yaw, pitch, weather });
        Object.assign(g.player, { x, z, yaw, y, act: 'idle', jumping: false, vy: 0 });
      }, { x, z, y, yaw, pitch, weather });
      await step(120);
      const { mode, player } = await state();
      assert.equal(mode, 'raid');
      assert(Math.hypot(player.x - x, player.z - z) < 0.1);
      await snap((process.env.JIANG_PREFIX || 'jiang45-') + id);
    }
  },
  'dev',
  1584,
  740,
);
