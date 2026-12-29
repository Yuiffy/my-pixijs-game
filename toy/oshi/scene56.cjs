// Compare street angles in an isolated camera fixture. Route runs use return50.cjs
// against the actual offline package, with no scene director or position writes.
process.env.FIXED = '6';
const { verify } = require('./verify.cjs');
const serial = require('./serial.cjs');
const { clear, floor, point, outerDoors } = require('./sim.cjs');
require('./fixture.cjs')('scene56');

const pi = Math.PI;
const views = {
  arch: [-125.81, -2.2, 0, pi + 0.193, -0.23],
  front: [-124.45, -3.3, 0, pi + 0.267, -0.247],
  mid: [-125.81, -2.2, 0, pi + 0.193, -0.23],
  eastMural: [-102.93, 71.82, 0, 0.055, -0.037],
  westMural: [-126, 54.1, 0, pi, 0.027],
  eastFace: [-112.52, 63.6, 0, pi / 2 + 0.024, -0.039],
  westFace: [-119, 64, 0, -pi / 2 - 0.119, -0.037],
  red: [-120.13, 62.26, 4.5, 0.068, 0.46],
  orange: [-108.51, 70.12, 4.5, pi + 0.002, 0.49],
  spice: [-115.73, 55.82, 4.5, -0.16, 0.51],
  gap: [-121.45, 65.08, 4.5, pi / 2 + 0.114, 0.45],
  upper2: [-121.7, 64, 4.5, 0.141, 0.321],
  upper3: [-110, 67.24, 4.5, pi + 0.216, 0.42],
  rear: [-128, 24.6, 0, 0, -0.252],
  alley: [-128, 9, 0, pi, -0.025],
  look: [-124, 1.58, 0, pi + 0.42, -0.332],
  bend: [-134, -2, 0, -2.35, -0.221],
  facing: [-140, -4.8, 0, 3.47, -0.258],
  west: [-145.4, 20, 0, 0, -0.225],
  street: [-145, 31, 0, 0.02, -0.095],
  side: [-139, 24, 0, -1.595, -0.036],
  lane: [-119, 26, 0, -1.55, -0.04],
  qy: [-113, 8, 0, pi, -0.078],
  fork: [-113, 18, 0, 3.38, -0.099],
  bowls: [-107.5, 35, 0, -pi / 2, -0.076],
  stalls: [-112, 43, 0, pi + 0.11, -0.035],
  rice: [-118.85, 55.64, 0, -1.286, 0.012],
  bbq: [-118.5, 59.43, 0, -1.692, 0.051],
  sour: [-118.22, 65.01, 0, -1.561, 0.071],
  soup: [-111.8, 55.8, 0, 1.219, 0.084],
  rolls: [-111.82, 60.7, 0, 1.413, 0.053],
  cake: [-111.57, 64.77, 0, 1.668, 0.059],
  hall: [-114, 63, 0, 0, -0.12],
  westStop: [-136, 1, 0, -1.64, -0.02, '西市公交'],
  northStep: [-102.43, 49, 0, pi, -0.103],
  rise: [-104.03, 53.52, 0, pi - 0.047, -0.25],
  upper: [-111.87, 54, 4.5, pi, 0.35],
  southStep: [-125.7, 76.3, 0, 0, -0.133],
  near: [-87, 0, 0, pi / 2, 0.04, '中山中路西段'],
  inside: [-78, 0, 0, pi / 2, 0.015, '中山中路西段', 0.46],
  edge: [-81.68, 0, 0, pi / 2, 0.122, '中山中路西段', 0.81],
  rush: [0, -68, 0, 0, 0.021, '北口车站', 0, true],
  loaded: [0, -79, 0, 0.14, 0.035, '北口车站', 0.62, true],
  quay: [239, 86, -6, -2.19, 0.21, '桥下步道', 0.58],
};
const filter = process.argv.slice(2);
const prefix = process.env.SCENE_PREFIX || 'scene56';
verify(async ({ page, step, assert, snap, state }) => {
  await page.click('#launch');
  await step(470);
  await page.evaluate((extra) => {
    const { g, v } = window.stage;
    g.actors = [g.player];
    g.loot = [];
    g.doors.push(extra);
    v().reset();
  }, outerDoors[0]);
  await serial(filter.length ? filter : Object.keys(views), async (name) => {
    const [x, z, y, yaw, pitch, gate, progress, rush] = views[name];
    assert(clear(point(x, z, y), 0.36) && Math.abs(floor(x, z, y) - y) < 0.08, name);
    await page.evaluate((q) => {
      const { g } = window.stage;
      const door = g.doors.find(d => d.name === q.gate);
      if (q.gate && !door) throw new Error(q.gate);
      Object.assign(g.player, { x: q.x, z: q.z, y: q.y, yaw: q.yaw, vy: 0, bag: 45 });
      Object.assign(g, { yaw: q.yaw, pitch: q.pitch, msgLife: 0, time: 25, weather: 0, roaming: !q.gate });
      g.focus = door || null;
      g.express = q.rush ? { origin: g.player, door, accepted: true, ambush: true, paid: false } : null;
      g.extractAt = q.progress ? g.doors.indexOf(door) : -1;
      g.holdSeconds = q.rush ? 9 : 6;
      g.extract = q.progress ? g.holdSeconds * (1 - q.progress) + 0.46 : 0;
    }, { x, z, y, yaw, pitch, gate, progress, rush });
    if (!gate) await page.keyboard.press('p');
    await step(460);
    const s = await state();
    assert(s.mode === 'raid' && Math.hypot(s.player.x - x, s.player.z - z) < 0.1, name);
    if (progress) assert(s.prompt.includes('守住撤离点'), s.prompt);
    await snap(`${prefix}_${name}`);
    if (!gate) await page.keyboard.press('p');
  });
}, 'dev', 1280, 720);
