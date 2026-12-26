// Traverse both levels rather than checking that the destination happens to be clear.
const assert = require('node:assert/strict');
const {
  Game,
  fresh,
  point,
  route,
  steer,
  range,
  angle,
  roam,
  floor,
  zone,
  altitude,
  shore,
  bankZ,
  northStops,
  createOuting,
  dateGesture,
  clear,
  isBasement,
  sights,
} = require('./sim.cjs');
const g = new Game(fresh());
let steps = 0;
function visit(q, partner = false) {
  const p = g.player;
  const dt = 1 / 60;
  g.keys.add('KeyW');
  g.keys.add('ShiftLeft');
  let path;
  let last = altitude(p);
  for (let i = 0; i < 3000 && range(p, q) > 0.53; i++) {
    if (i % 26 === 0) path = route(p, q);
    g.yaw = angle(p, steer(p, q, path));
    g.tick(dt);
    assert(clear(p, 0.369), JSON.stringify({ x: p.x, y: p.y, z: p.z }));
    assert(Math.abs(altitude(p) - last) < 0.36);
    last = altitude(p);
    steps++;
  }
  assert(range(p, q) < 0.53, JSON.stringify([q, point(p.x, p.z, p.y)]));
  g.keys.clear();
  for (let j = 0; j < 160; j++) g.tick(dt);
  if (partner) {
    const a = g.outing.partner;
    assert(range(p, a) < 3.1, JSON.stringify([q, point(a.x, a.z, a.y)]));
    assert(Math.abs(a.y - floor(a.x, a.z, a.y)) < 0.17);
    assert(Math.abs(a.y - p.y) < 0.31);
  }
}
const start = (x, z, y = 0) => {
  roam(g);
  Object.assign(g.player, point(x, z, y));
};
start(61, -19);
for (const q of [
  point(94, -19),
  point(119, -22),
  point(154, -25),
  point(190, 48),
  point(190, 71),
  point(190, 60, 4.5),
  point(172, 42),
])
  visit(q);
assert(altitude(point(0, 0)) - altitude(point(0, 149, -6)) > 11);
start(232, 41);
visit(point(232, 85, 4.5));
assert.equal(zone(g.player), '文惠桥北端');
visit(point(232, 43));
start(221, bankZ(221, 150), -6);
for (const x of [231, 239, 222]) {
  const z = bankZ(x, 150);
  visit(point(x, z, shore(z, x)));
  assert(!isBasement(g.player));
  assert(Math.abs(altitude(g.player) + 11.64) < 0.02);
}
start(-33, -195);
g.outing = createOuting('sui-cat');
g.outing.slow = false;
g.tick(1 / 60);
for (const q of [northStops[0], point(-27, -217), northStops[1], point(-12, -249, 4.5), point(0, -267, 4.5)])
  visit(q, true);
for (const action of ['KeyF', 'up', 'KeyF', 'up', 'KeyR', 'KeyF', 'up']) {
  dateGesture(g, action);
  g.tick(1 / 60);
  assert(Math.abs(g.outing.partner.y - 4.5) < 0.02);
}
assert.equal(g.outing.bond, 'free');
for (const q of [northStops[2], point(57, -258), northStops[3]]) visit(q, true);
assert(!clear(point(88.62, -195)));
for (const q of [point(89.32, -198.87), point(86.34, -195.01), point(85.22, -191.77), point(75.6, -195)])
  visit(q, true);
// Continue around the museum and back through the shopping centre, without warping.
for (const q of [
  point(75.7, -168.6),
  point(109, -168.6),
  point(119.42, -178.76),
  point(117.65, -217.01),
  point(119.08, -258.5),
  point(86.57, -258.5),
  point(58.11, -258.5),
  point(-60, -258.5),
  point(-111.5, -258.5),
  point(-108, -171.94),
  point(-62, -168.6),
])
  visit(q, true);
for (const s of northStops) {
  assert.equal(zone(s), s.name);
  assert(sights.some((v) => v.name === s.name));
}
console.log(steps, 'walking steps, both bridge levels, gates, atrium, outing, handheld and ride verified');
