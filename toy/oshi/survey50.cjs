const sequential = require('./serial.cjs');
// Local camera survey. Only seed the observation point; use the normal
// camera, input, scenery, position readout, depth test and map.
process.env.FIXED = '58092';
require('./fixture.cjs')('survey50');
const { verify } = require('./verify.cjs');
const { clear, floor, point, views } = require('./sim.cjs');

const pi = Math.PI;
const series = {
  west: views['柳侯公园'],
  approach: [127, -218, 0, 1.91, -0.02],
  high: [165, -231, 0, 1.37, 0.047],
  covered: views['柳湖廊桥'],
  under: [193, -235, 1.72, -0.23, 0.07],
  reeds: [211, -226, 0, -1.02, -0.066],
  qingfeng: views['清风桥'],
  view: [216, -181, 0, -0.29, 0.018],
  pond: views['罗池'],
  pavilion: [211.6, -136, 0, 2.16, -0.137],
  shrine: views['柳侯祠'],
  court: [185, -125.5, 1.35, 0, -0.19],
  south: [205, -113, 0, pi, -0.15],
  hospital: [116.3, -190, 0, 1.68, -0.12],
  bay: [191, -169, 0, 1.32, -0.01],
  east: [231, -199, 0, pi / 2, -0.026],
  approachm: [-111, 3.3, 0, pi + 0.16, -0.07],
  qing: views['青云路'],
  dou: [-113, 16, 0, 1.06, -0.101],
  sesame: [-113, 13.25, 0, -pi / 2, -0.08],
  pan: [-113.5, 19.9, 0, -pi / 2, -0.09],
  tang: [-113, 19.75, 0, pi / 2, -0.057],
  hei: [-109.75, 35, 0, -pi / 2, -0.103],
  corner: [-117, 26.41, 0, 1.81, -0.093],
  art: views['螺之神韵'],
  mural: [-119.8, 44.75, 0, 0, -0.104],
  fork: [-113.2, 20.02, 0, 3.38, -0.123],
  back: [-130.008, 24.5, 0, -1.571, -0.074],
  fruit: [-129.9, 76, 0, 0, -0.035],
  market: views['青云菜市'],
  fairmap: [-30.3, 91.017, 0, 3.166, 0.086],
  eastmap: [65, -26, 0, 0.31, -0.182],
  parkmap: [165, -231, 0, 0.414, -0.094],
  foodmap: [-113.6, 19.7, 0, pi, -0.05],
  bao: [55.8, -24.15, 0, pi, -0.08],
  tea: [101, -22, 0, 0, -0.115],
  lao: [58.1, 17.5, 0, -pi / 2, -0.298],
  lid: [58, 6.21, 0, 3.33, -0.054],
  frontage: views['联华印刷厂旧址'],
  brick: [116.913, -21.5, 0, 0.42, -0.178],
  hall: [121.5, -29.372, 0, -0.109, 0.083],
  startstep: [117.9, -29.349, 0, 0, -0.144],
  landing: [117.85, -40.8, 4.2, -0.122, -0.173],
  books: [121.391, -42.137, 4.5, pi, 0.058],
  window: [118.649, -29.347, 4.5, pi, 0.158],
  press: [121.932, -35.369, 0, -1.258, 0.088],
  print: [121.326, -31.777, 0, 0, 0.017],
  through: [121.552, -37.567, 0, 0.074, 0.025],
  rear: [122.517, -49.051, 0, pi + 0.265, -0.179],
  jet: views['水上喷泉'],
  sheet: [102, 150, -6, pi, -0.195, 9.17],
  crest: [93, 146, -5.25, pi + 0.388, -0.153, 17.68],
  burst: [78, 143, -4.5, pi - 0.591, -0.161, 24.66],
  lookout: [5.35, 141.54, 4.5, 2.049, 0.035, 8],
  deck: [-85.44, 138.1, 4.5, 1.836, 0.056, 18],
  dock: [6.5, 169, -6, pi / 2 + 0.032, -0.098, 9.65],
  spray: [141, 149, -6, 3.96, -0.141, 1.98],
  fqcorner: [-85.5, 0.35, 0, 2.31, -0.394],
  fqside: [-65.23, -2.33, 0, 3.62, -0.319],
  plaza: views['风情港商场'],
  mezz: [-55.42, 35.621, 4.5, -1.47, 0.026],
  lane: views['风情港内街'],
  westgate: [-88, 21, 0, 2.21, -0.26],
  ground: [-73, 11.64, 0, 3.17, -0.012],
  counter: [-75.1, 18.81, 0, 0.975, 0.076],
  tv: [-71.91, 26.89, 0, -0.09, 0.039],
  fstairs: [-80, 13.49, 0, 3.117, -0.11],
  insideMall: [-80, 27.51, 4.5, 1.56, 0.017],
  sky: [-64.34, 35.83, 4.5, 1.57, 0.027],
  walkout: [-51.06, 37.9, 4.5, 3.22, 0.074],
  reverse: [-51.3, 62.5, 0, 0.065, -0.098],
  underMall: [-56.19, 40.98, 0, -0.103, -0.216],
  fq: views['风情港夜市'],
  aisle: [-30.3, 91.017, 0, 3.164, 0.046],
  dusk: [-22, 87.68, 0, pi - 0.032, -0.063],
  rings: [-33.08, 105.5, 0, -pi / 2, 0.084],
  exit: [-30.752, 109.9, 0, 0, 0.039],
  glass: [-34.41, 79.27, 0, pi - 0.239, -0.174],
  map: [185, -199, 0, 1.53, -0.036],
  center: [0.5, 18.28, 0, 0, -0.258],
  gongmao: [-39.95, 6.72, 0, 0.18, -0.467],
  tower: [-91.37, -2.19, 0, 1.305, -0.447],
  foyer: [-21.7, -5.03, 0, -0.922, -0.135],
  side: [-52.57, -5.03, 0, 1.144, -0.164],
  merch: [-48.65, -14.49, 4.5, 1.481, -0.104],
  roof: [-25.73, -10.718, 9, 2.51, 0.045],
  steps: [-47.62, -11.254, 4.5, pi / 2, -0.21],
  westview: [16.92, -7.8, 4.5, -1.583, -0.376],
  dongdu: [5.24, -5.97, 0, 0.91, -0.226],
  cola: [15.556, -6.066, 0, -0.036, -0.152],
  wings: [17.39, -12.663, 4.5, -0.039, -0.065],
  seats: [15.42, -16.238, 4.5, 1.89, 0.076],
  burger: [18.2, -17.486, 0, 3.771, -0.026],
  upper: [16.91, -13.5, 4.5, pi, -0.018],
};
const choose = process.argv.slice(2);
verify(
  async ({ page, assert, state, step, snap }) => {
    await page.click('#roam');
    await step(640);
    assert((await state()).roaming);
    await sequential(choose.length ? choose : Object.keys(series), async (name) => {
      const [x, z, y, yaw, pitch, time] = series[name];
      if (!clear(point(x, z, y), 0.36) || Math.abs(floor(x, z, y) - y) > 0.08) throw Error(`Illegal viewpoint ${name}`);
      await page.evaluate(
        (view) => {
          const { g } = window.stage;
          Object.assign(g.player, { x: view.x, z: view.z, y: view.y, yaw: view.yaw, vy: 0 });
          Object.assign(g, { yaw: view.yaw, pitch: view.pitch, msgLife: 0 });
          if (view.time != null) g.time = view.time;
        },
        { x, z, y, yaw, pitch, time },
      );
      await step(550);
      const s = await state();
      assert(Math.hypot(s.player.x - x, s.player.z - z) < 0.1, name);
      const key = name.endsWith('map') ? 'm' : 'p';
      await page.keyboard.press(key);
      if (key === 'm' && name !== 'map') await page.locator('button[data-locate]').click();
      await step(140);
      await snap(`city50_${name}`);
      await page.keyboard.press(key);
    });
    console.log('draws', await page.evaluate(() => window.stage.v().renderer.info.render));
  },
  'dev',
  1344,
  756,
);
