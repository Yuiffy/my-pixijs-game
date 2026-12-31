// Fixed cameras facing ordinary street fronts as well as local landmarks.
// View-only fixture. No stage hooks are included in the release build.
process.env.FIXED = '6';
const sharp = require('../../tmp/oshi/node_modules/sharp');
const { verify } = require('./verify.cjs');
const serial = require('./serial.cjs');
const { clear, floor, point } = require('./sim.cjs');
require('./fixture.cjs')('scene58');

const views = {
  // The rain sky and river horizon share far depth. Keep a clear view
  // of the other bank from the arch, the promenade and the ferry.
  arch: [189.57, 61.7, 0, 3.01, -0.19],
  outlook: [190, 79.12, 0, 3.14, -0.06],
  wenhui: [190.33, 123.25, -6, 2.062, -0.056],
  dock: [-15.64, 144.7, -4.7625, 3.14, -0.048],
  westhouse: [128, 29.1, 0, 2.905, -0.227],
  eastbrick: [143, 26.7, 0, 1.429, 0.289],
  brocade: [-145, 33, 0, 1.531, -0.087],
  tiled: [-146, 10, 0, 3.111, -0.042],
  cloth: [-143.2, 25.6, 0, 1.439, -0.073],
  lane: [128, 29.1, 0, 1.314, -0.078],
  gate: [137, 28.7, 0, 0.034, -0.099],
  arc: [144, 26.9, 0, 3.162, -0.065],
  curve: [178, 24.1, 0, 1.214, -0.113],
  alley: [165, 27.5, 0, -1.728, -0.041],
  yard: [190, 26, 0, 0.102, -0.164],
  gable: [-141, 41.6, 0, -0.323, -0.163],
  arcade: [-118.97, 47.57, 0, -1.611, -0.082],
  clock: [-135.5, 44.9, 0, 3.18, -0.392],
  gears: [-135.5, 44.9, 0, 3.18, -0.392],
  red: [-144, 44, 0, 2.198, -0.275],
  gear: [-127.86, 64.2, 0, -1.59, -0.353],
  flank: [-129.53, 74, 0, -0.265, -0.165],
  outer: [-129.53, 55, 0, 3.41, -0.236],
  loft: [-126, 57, 4.5, -2.408, 0.025],
  fork: [-135.5, 44.9, 0, 3.13, -0.155],
  silk: [-144, 44, 0, 2.542, -0.183],
  bao: [-45.8, -72.58, 0, -1.566, -0.037],
  tire: [-129, -30, 0, -0.18, -0.065],
  laundry: [-75, -57, 0, 3.14, -0.08],
  letter: [126.75, -34.96, 0, -1.649, -0.072],
  bend: [121, 31.25, 0, 1.32, -0.079],
  cafe: [31.55, -110.08, 0, 0.45, -0.021],
  market: [-113, 59.08, 0, 3.185, -0.063],
  steam: [-44.8, 17.8, 0, -0.57, -0.082],
  eastward: [-73, -54, 0, 1.54, -0.075],
  west: [-64, -56, 0, -1.57, -0.075],
  mural: [34.63, -103, 0, -1.64, -0.079],
  post: [11.5, -109.65, 0, 0.46, -0.011],
  return: [46.45, -110.77, 0, -1.832, -0.056],
  awning: [33.29, -109.26, 0, -0.1, 0.062],
  desk: [-46.56, 18.26, 0, 0.981, -0.04],
  fish: [12.2, -110.85, 0, 1.525, -0.067],
  tea: [26.4, -109.1, 0, 1.024, -0.048],
  mouth: [34.6, -95, 0, -0.006, -0.114],
  qy: [-113, 9.7, 0, 3.13, -0.089],
  fruit: [-113.4, 26.7, 0, -1.734, -0.09],
  fold: [-145.21, 22.1, 0, 3.352, -0.042],
  port: [-60, 28, 0, 1.541, -0.057],
  steps: [-51.6, 43.38, 0, 3.103, -0.037],
  pier: [-45.7, 44.2, 0, 1.801, -0.05],
  theatre: [65, -26, 0, -1.571, -0.044],
  park: [27, -87, 0, 1.614, -0.067],
  north: [0, -46.2, 0, -0.143, -0.083],
  print: [127.41, -39, 0, 0.085, -0.063],
  back: [-131, -25.46, 0, 0.07, -0.006],
  hidden: [-71, -55, 0, -1.617, -0.069],
  south: [-51, 61, 0, -0.051, -0.134],
  east: [88.65, -12, 0, 0.025, -0.095],
  corner: [46.5, -17, 0, 0.134, -0.112],
};
const filter = process.argv.slice(2);
for (const name of filter) if (!Object.hasOwn(views, name)) throw new Error(`Unknown view ${name}`);
const prefix = process.env.SCENE_PREFIX || 'scene58';
verify(
  async ({ page, step, assert, snap, state }) => {
    await page.click('#launch');
    await step(480);
    await page.evaluate(() => {
      const { g, v } = window.stage;
      g.actors = [g.player];
      g.loot = [];
      g.doors = [];
      v().reset();
    });
    await serial(filter.length ? filter : Object.keys(views), async (name) => {
      const [x, z, y, yaw, pitch] = views[name];
      assert(clear(point(x, z, y), 0.35) && Math.abs(floor(x, z, y) - y) < 0.09, name);
      await page.evaluate(
        (q) => {
          const { g, v } = window.stage;
          v().renderer.info.autoReset = false;
          v().renderer.info.reset();
          Object.assign(g.player, { x: q.x, z: q.z, y: q.y, yaw: q.yaw, vy: 0 });
          Object.assign(g, { yaw: q.yaw, pitch: q.pitch, msgLife: 0, time: q.t, weather: q.weather, roaming: true });
        },
        { x, z, y, yaw, pitch, weather: Number(process.env.STORM || 0), t: name === 'gears' ? 44.6 : 42 },
      );
      await page.keyboard.press('p');
      await step(125);
      const s = await state();
      assert(s.mode === 'raid' && Math.hypot(s.player.x - x, s.player.z - z) < 0.12, name);
      const metrics = await page.evaluate(() => {
        const { render, memory } = window.stage.v().renderer.info;
        return { calls: render.calls, tris: render.triangles, textures: memory.textures };
      });
      console.log(name, metrics);
      assert(metrics.tris > 200 && metrics.textures > 10, name);
      const frame = await snap(`${prefix}_${name}`);
      if (name === 'wenhui') {
        // The strip above the water and below the first span must have
        // real lamps. Reflections alone can survive an obscured horizon.
        const pixels = await sharp(frame)
          .removeAlpha()
          .extract({ left: 28, top: 300, width: 303, height: 68 })
          .raw()
          .toBuffer();
        let lights = 0;
        for (let i = 0; i < pixels.length; i += 3) {
          if (pixels[i] > 120 && pixels[i + 1] > 68 && pixels[i] > pixels[i + 2] * 1.1) lights++;
        }
        assert(lights > 80, `missing far bank behind Wenhui Bridge (${lights})`);
      }
      await page.keyboard.press('p');
    });
  },
  'dev',
  1280,
  720,
);
