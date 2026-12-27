// Replay a complete evacuation at the stair corner from ticket WX-1OG6G3P-E13WU1OGP.
// An operator who already picked an exit kept turning back to a B1 sentry
// every seven seconds until the end of the raid.
const assert = require('node:assert/strict');
const { Game, actor, fresh, point, angle, clear, visible, range } = require('./sim.cjs');

function scene() {
  const g = new Game({ ...fresh(), runs: 3 });
  g.start(3655145221);
  g.deploy();
  assert.equal(g.ticket, 'WX-1OG6G3P-E13WU1OGP');
  Object.assign(g.player, point(0, -236));
  const exit = g.doors.find(d => d.name === '中山中路西段');
  assert(exit);
  return { g, exit };
}

for (const hz of [24, 30, 60, 90, 120, 144]) {
  const { g, exit } = scene();
  g.time = 108;
  const p = g.player;
  const a = actor('sui-blue', point(-73.609, -70.063, -2.032), 2);
  const b = actor('imp', point(-89, -69, -6), 1);
  Object.assign(a, { bag: 140, goal: exit, yaw: angle(a, b), brain: 0 });
  Object.assign(b, { guard: 5, brain: 999 });
  g.actors = [p, b, a];
  g.loot = [];
  g.parcel.at = Infinity;
  g.weather = 0;
  assert(visible(a, b) && clear(a) && clear(b));
  assert(range(a, b) > 7 && range(a, b) < 16);
  g.tick(1 / hz);
  assert.equal(a.target, -1);
  assert.equal(a.goal, exit);
  // Current aggressors, rival operators and the player are still threats.
  for (const kind of ['current', 'rival', 'player', 'close']) {
    Object.assign(a, { x: -73.609, z: -70.063, y: -2.032, act: 'idle', target: -1, yaw: angle(a, b), brain: 0, goal: exit });
    Object.assign(p, point(0, -236));
    Object.assign(b, point(-89, -69, -6), { role: 'imp' });
    if (kind === 'current') a.target = b.id;
    if (kind === 'rival') b.role = 'nana';
    if (kind === 'player') Object.assign(p, point(b.x, b.z, b.y));
    if (kind === 'close') Object.assign(b, point(-70.6, -72, -3));
    g.tick(1 / hz);
    assert.equal(a.target, kind === 'player' ? p.id : b.id, kind);
  }
}

const { g, exit } = scene();
const blue = g.actors.find(a => a.role === 'sui-blue');
assert(blue);
let heading = false;
for (let i = 0; i < 200 * 30 && blue.act !== 'out'; i++) {
  g.tick(1 / 30);
  g.events.length = 0;
  if (blue.goal === exit && blue.y < -1 && blue.bag >= 95) heading = true;
}
assert(heading && blue.deal > 5.49);
assert.equal(blue.act, 'out');
assert(range(blue, exit) < 2.3);
console.log('PASS stair exit and six rates of threat checks', g.time.toFixed(2), exit.name, blue.bag);
