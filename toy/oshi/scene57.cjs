// Camera fixtures for the eastern terraces and the boat landing. The
// playable boat.cjs runs both crossings without modifying the world.
process.env.FIXED = '6';
const { verify } = require('./verify.cjs');
const serial = require('./serial.cjs');
const { clear, floor, point } = require('./sim.cjs');
require('./fixture.cjs')('scene57');

const pi = Math.PI;
const views = {
  deckFront: [232, 84, 4.5, pi, 0.022],
  deckClose: [231.5, 89.28, 4.5, pi - 0.117, -0.081],
  deckSide: [228.3, 86.41, 4.5, 2.355, 0.112],
  stairbed: [190.27, 121.24, -6, 0.091, -0.167],
  archway: [225.26, 95.2, -6, 1.016, -0.186],
  edge1: [240.2, 44.9, 0, 1.245, -0.189],
  edge2: [241.4, 57.1, 0, 1.684, -0.055],
  edge3: [240.8, 65.8, -2.25, 1.417, -0.048],
  edge4: [240.6, 75.55, -4.5, 1.032, -0.12],
  edge5: [240, 87, -6, 1.012, -0.12],
  edge6: [241.2, 84.4, -6, 0.35, -0.052],
  deckEnd: [236.4, 70, 4.5, 1.333, 0.183],
  downhill: [204.2, 79, 0, 2.21, 0.189],
  approach: [234, 41, 0, 2.11, -0.025],
  topView: [232, 80, 4.5, 2.241, -0.031],
  westWalk: [207.1, 108.93, -6, -2.147, -0.06],
  viewEast: [182.92, 125.59, -6, 1.182, 0.009],
  poplar: [169.52, 135.71, -6, -1.92, 0.044],
  shoreRun: [147, 150, -6, -1.731, 0.038],
  stepsRoad: [193, 89.91, 0, -1.933, -0.069],
  westTurn: [-39, 112.6, 0, 2.35, -0.112],
  eastTurn: [50, 114.3, 0, -2.296, -0.101],
  dockLook: [-29.1, 119.8, 2.25, -1.096, -0.114],
  car: [3.7, 113.35, 0, 1.976, 0.018],
  kerb: [-34.24, 113.3, 0, -1.987, 0.071],
  kerb2: [7, 112.254, 0, 2.888, 0.081],
  kerb3: [79.58, 117.66, 0, 0.728, 0.093],
  kerb4: [128.76, 115.95, 0, -1.141, 0.072],
  carWest: [29.6, 112.31, 0, 1.984, 0.127],
  row1: [-48, 125, -0.75, -1.078, -0.34],
  row2: [3, 128.8, -2.175, 0.041, -0.261],
  row3: [28.6, 120, 4.5, 0.405, -0.241],
  row4: [68, 132, -2.25, -0.698, -0.218],
  row5: [-81.58, 128, -1.875, -0.749, -0.105],
  beam: [-20, 120, 4.5, 0.8, -0.233],
  here: [5.1, 141.6, 4.5, 0.01, -0.079],
  toDock: [13, 112, 0, 2.93, -0.067],
  toTown: [0, 149, -6, 0, -0.26],
  highRoad: [-20.3, 120, 4.5, 1.52, 0.093],
  canopyLook: [-6, 137, -3.375, 1.953, -0.246],
  underpass: [3.56, 150, -6, 0, -0.316],
  lowerPass: [3, 139, -4.125, -0.267, -0.046],
  poster: [11, 142, -4.5, pi / 2, -0.246],
  eastPass: [17, 142, -4.5, -1.6, -0.219],
  yard: [27, 150, -6, -1.116, -0.203],
  viewRamp: [11, 150, -6, 0.631, -0.224],
  spur: [5, 120, 4.5, pi, 0.036],
  balcony: [5, 134, 4.5, pi, 0.04],
  south: [5, 141, 4.5, pi, 0.006],
  left: [17, 142, 4.5, -1.546, -0.011],
  right: [-6, 138, 4.5, 1.841, -0.061],
  xSlope: [5, 145, -4.875, 1.432, -0.161],
  skyDeck: [102.43, 60.77, 9, 2.87, -0.073],
  skyEast: [193.82, 65.12, 0, 1.993, -0.01],
  skyView: [200.2, 60.34, 4.5, 2.21, -0.081],
  atSlope: [189, 88, 0, 2.04, -0.116],
  northGate: [190.1, 51.03, 0, pi, -0.265],
  quayNorth: [-15.6, 142, -4.5, -0.68, -0.305],
  doorway: [187.29, 63.67, 0, pi - 0.51, -0.181],
  glow: [96.31, 60.04, 9, 1.903, -0.055],
  rooftop: [108.74, 60.04, 9, -1.964, -0.071],
  stairsN: [98.6, 55.77, 8.25, 3.345, -0.171],
  stairsS: [109, 66.34, 8.55, -0.271, -0.175],
  breezy: [104.7, 59.13, 9, -2.39, -0.04],
  arbour: [103.92, 60.34, 9, 2.303, -0.171],
  lantern: [107.8, 63.74, 9, -1.185, -0.088],
  gold: [106.74, 60.53, 9, -2.008, -0.055],
  arrivalN: [109.83, 26.1, 0, 3.732, -0.153],
  gardenTurn: [91, 53, 3.9, 1.609, -0.047],
  gardenMap: [100, 60.32, 9, 2.722, -0.05],
  gardenLook: [105.29, 59.18, 9, 3.833, -0.038],
  gardenView: [100.78, 60.22, 9, 2.457, -0.091],
  gardenNight: [99.03, 60.84, 9, 2.606, -0.103],
  gardenMoon: [100.49, 59.52, 9, 2.831, -0.141],
  kioskEntry: [95.12, 52.313, 4.5, 0.93, 0.012],
  upWest: [81, 53, 0.15, 1.62, -0.26],
  roofExit: [105.6, 60.56, 9, 2.526, -0.067],
  lounge: [99, 60, 9, 2.82, -0.078],
  garden: [97, 62.5, 9, 1.596, 0.035],
  plants: [108.6, 60, 9, -1.889, -0.018],
  bay: [107, 62, 9, 2.995, 0.096],
  city: [107.6, 62, 9, -2.33, 0.11],
  hotel: [88, 46, 0, 1.815, -0.12],
  check: [102, 86, 0, 0.081, -0.179],
  stairwell: [101.5, 75, 4.5, 0.217, -0.02],
  westDeck: [107, 46, 4.5, -2.661, -0.045],
  overpass: [104, 41, 4.5, 2.91, 0.008],
  top: [106, 53, 4.5, -2.873, 0.02],
  skyway: [117, 74, 0, 0.088, -0.165],
  drive: [104, 64, 0, 1.5, -0.146],
  street: [99, 66, 0, 1.59, -0.103],
  curb: [152, 48, 0, -1.89, -0.238],
  check2: [106, 84, 0, 0.02, -0.07],
  facade: [119, 47, 0, 2.818, -0.13],
  drinks: [113.8, 60, 4.5, -1.627, 0.047],
  insideDoor: [92.08, 45.03, 0, 1.574, 0.044],
  riverDeck: [102.4, 63.8, 9, 2.97, 0.177],
  sundown: [101.5, 75, 4.5, 2.74, -0.12],
  return: [99, 60, 9, 0.094, 0.127],
  ticketsNorth: [1.1, -104, 0, 3.09, 0.093],
  ticketsOld: [-114.3, 62.6, 0, 3.417, 0.083],
  ticketsRoof: [105.77, 49.47, 4.5, 0.09, 0.035],
  gate: [190, 79.12, 0, 0, -0.209],
  front: [189.7, 78.17, 0, 0.012, -0.183],
  side: [178.3, 82.4, 0, 0.46, -0.18],
  porch: [186.2, 69.28, 0, 0.357, -0.359],
  vault: [190, 61.47, 0, 0, -0.039],
  through: [190, 58.85, 0, pi, 0.017],
  inside: [190.2, 43, 0, pi, -0.213],
  stair: [204.4, 76.95, 0, -0.1, -0.242],
  deck: [200.2, 60.34, 4.5, -pi / 2, -0.017],
  above: [186.78, 61, 4.5, 2.09, 0.014],
  road: [165, 107.68, 0, 1.12, -0.082],
  ridge: [179, 96.8, 0, 0.54, -0.225],
  watch: [191.24, 89.63, 0, -0.065, -0.22],
  down: [195.75, 72.87, 0, 2.96, 0.296],
  bendTop: [210.74, 72.39, 0, -0.765, 0.192],
  curbEast: [208.03, 78.4, 0, -0.53, -0.104],
  lowerEast: [198.85, 84.21, 0, 1.009, 0.067],
  archRamp: [202.61, 77.3, 0, 0.833, -0.136],
  bend: [211.5, 74.3, 0, -1.122, -0.102],
  pass: [187.56, 114.99, -4.5, -0.77, -0.214],
  quay: [-14.7, 144.7, -4.7625, pi, 0.026],
  west: [-16.01, 141.68, -4.5, pi, -0.015],
  east: [16.74, 143, -4.5, pi + 0.093, -0.045],
  high: [0, 123.1, -0.0375, pi, 0.159],
  counter: [-15.87, 149, -6, pi + 0.23, -0.025],
  walk: [16, 160.74, -6, 3.59, 0.135, 11],
  crossing: [-20.4, 171.72, -6, 1.981, 0.036, 8],
  landing: [3.33, 168, -6, pi + 0.339, 0.039, 1.46],
  liner: [0, 171.65, -6, pi, -0.083, 0],
  bank: [2, 171, -6, 0, -0.092, 0],
  board: [0.7, 170.3, -6, 3.258, 0.191, 0, 0.52],
  rail: [16, 155, -6, 3.105, 0.121, 0],
  sail: [16.21, 173.4, -6, -1.974, 0.027, 0],
  doors: [0.19, 174.66, -6, 3.156, -0.023, 1.05],
  mid: [-4.33, 172.096, -6, 2.39, -0.009, 5],
  sideJet: [-4.906, 175.247, -6, 2.241, 0.236, 0],
  steps: [-15.62, 155.73, -6, 3.16, -0.014],
  cabin: [-13.883, 174.79, -6, 0.753, -0.064, 0],
  dispatch: [14.08, 165.86, -6, 3.738, -0.083, 11],
  guide: [-15.89, 161.67, -6, 2.656, 0.246, 9],
  entry: [-16.02, 149.1, -6, 3.317, -0.049, 13],
  amber: [15.72, 147.45, -5.794, 3.032, 0.053, 7],
  docked: [16.11, 149, -6, 2.947, -0.041, 0],
  sky: [-17.26, 162.18, -6, 2.445, 0.082, 4],
  near: [0.75, 174.46, -6, 3.216, -0.053, 0],
  aft: [-14, 174, -6, 2.02, 0.087, 0],
};
const ride = {
  jetty: [0.86, 0, 0],
  ramp: [1.66, 0, 0],
  aisle: [2.42, 0, 0],
  seats: [2.71, pi * 0.5, 0.272],
  pano: [4.2, 0, 0],
  saloon: [6.7, pi, 0.173],
  glimpse: [5.87, pi, -0.012],
  departing: [10.9, pi, 0.021],
  port: [19, pi - 0.301, 0.064],
  lights: [12.6, 0, 0],
  liujiang: [17.4, 0, 0],
  riverfront: [24.5, 0, 0],
  jets: [31.4, 0, 0],
  towers: [32.2, 0.3, 0.167],
  eastward: [35.7, 0, 0],
  homecoming: [44.7, pi, 0.131],
};
for (const name of Object.keys(ride)) views[name] = [0.92, 172, -6, pi + ride[name][1], ride[name][2], 0];
const filter = process.argv.slice(2);
for (const name of filter) {
  if (!Object.hasOwn(views, name)) throw new Error(`Unknown scene view: ${name}. Choose from ${Object.keys(views).join(', ')}`);
}
const prefix = process.env.SCENE_PREFIX || 'scene57';
verify(async ({ page, step, assert, snap, state }) => {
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
    const [x, z, y, yaw, pitch, arrival, hold] = views[name];
    const valid = clear(point(x, z, y), 0.35) && Math.abs(floor(x, z, y) - y) < 0.09;
    assert(valid, [name, x, z, y, floor(x, z, y)].join(' '));
    await page.evaluate((q) => {
      const { g } = window.stage;
      Object.assign(g.player, { x: q.x, z: q.z, y: q.y, yaw: q.yaw, vy: 0 });
      Object.assign(g, { yaw: q.yaw, pitch: q.pitch, msgLife: 0, time: 42 - (q.arrival || 0), weather: q.weather, roaming: !q.hold, holdSeconds: 6 });
      g.previewArrival = q.visit ? 0 : null;
      g.deckVisit = q.visit ? { since: g.time - q.visit[0], yaw: Math.PI, pitch: 0.09 } : null;
      Object.assign(g.boat, { called: !q.visit && q.arrival !== undefined, west: true, arrival: q.arrival || 0, boarding: !!q.hold, hold: q.hold ? q.hold * 6 : 0, wave: 1 });
    }, { x, z, y, yaw, pitch, arrival, hold, visit: ride[name], weather: Number(process.env.STORM || 0) });
    if (!hold) await page.keyboard.press('p');
    await step(125);
    const s = await state();
    assert(s.mode === 'raid' && Math.hypot(s.player.x - x, s.player.z - z) < 0.12, name);
    await snap(`${prefix}_${name}`);
    if (!hold) await page.keyboard.press('p');
  });
}, 'dev', 1280, 720);
