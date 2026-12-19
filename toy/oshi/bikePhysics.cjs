const {
  Game,
  fresh,
  clear,
  range,
  point,
  shafts,
  ride,
  toggleRide,
  leaveBike,
  actor,
  visible,
  garage,
  route,
} = require('./sim.cjs');
const assert = require('node:assert/strict');
const g = new Game(fresh());
g.start(40);
const p = g.player,
  v = g.mob.rides[0];
for (const site of garage().rides) {
  assert(clear(site, 1));
  const origin = point(0, 68);
  assert(route(origin, site).length > 0, JSON.stringify(site));
}
function mount(x, z, yaw = 0) {
  if (p.riding) leaveBike(g);
  Object.assign(v, point(x, z), { power: 100 });
  Object.assign(p, point(x, z));
  g.yaw = yaw;
  toggleRide(g);
  assert(p.riding);
  g.keys.add('KeyW');
  g.keys.add('ShiftLeft');
}
function run(t) {
  for (let i = 0; i < 60 * t; i++) if (p.riding) ride(g, 1 / 60);
}
for (const mouth of shafts) {
  const { x, z, dx, dz } = mouth;
  mount(x - dx * 2.9, z - dz * 2.9, Math.atan2(dx, -dz));
  run(1);
  assert(!p.riding);
  assert.equal(p.y, 0);
  assert(clear(v));
  assert(visible(v, p));
}
mount(1.91, 67.83);
run(0.81);
const foe = actor('imp', point(p.x, p.z - 1.6), g.actors.length);
g.actors.push(foe);
run(0.05);
assert(foe.hp < foe.max);
g.keys.add('KeyS');
run(0.66);
assert(g.mob.speed < 1);
g.keys.delete('KeyS');
v.power = 0.01;
run(1);
assert(!p.riding);
mount(0, 65);
g.hit(foe, p, false);
assert(!p.riding);
assert.equal(p.act, 'hurt');
g.keys.clear();
g.freeze = 0;
for (let i = 0; i < 27; i++) g.tick(1 / 60);
mount(0, 65);
g.key('Space');
assert(!p.riding && p.act === 'roll');
console.log('All parking spots connected. Stairs, collision, braking, power, hit and roll verified');
