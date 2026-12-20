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
  floor,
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

// Keep the river deck and the sloped trail below it independent at the same XZ.
for (const hz of [24, 60, 144]) for (const [x, z, y, end, elevation] of [
  [-88, 98, 0, 145, 4.5], [-88, 145, 4.5, 98, 0],
  [-88, 122, 0, 150, -6], [-88, 150, -6, 122, 0],
  [-45, 122, 0, 151, -6], [-45, 151, -6, 122, 0],
]) {
  const game = new Game({ ...fresh(), runs: 2 });
  game.start(100);
  game.actors.length = 1;
  const player = game.player;
  const bike = game.mob.rides[0];
  Object.assign(bike, point(x, z, y));
  Object.assign(player, point(x, z, y));
  game.yaw = end > z ? Math.PI : 0;
  toggleRide(game);
  game.keys.add('KeyW');
  game.keys.add('ShiftLeft');
  const n = Math.ceil(60 / hz);
  for (let i = 0; i < 5 * hz && (end - player.z) * (end - z) > 0; i++) {
    for (let j = 0; j < n; j++) game.tick(1 / (hz * n));
    assert(player.riding && clear(player));
    assert(Math.abs(player.y - floor(player.x, player.z, player.y)) < 0.04);
  }
  assert(Math.abs(player.z - end) < 1 && player.y === elevation);
  toggleRide(game);
  assert(!player.riding && clear(bike) && range(player, bike) < 2);
}
// Sweeping across x=-92.367 used to snap the rider from 0.6 to street
// level without clearing the final centimetre of the stair collider.
{
  const game = new Game(fresh());
  game.start(40);
  game.actors.length = 1;
  const rider = game.player;
  Object.assign(rider, point(-91.54, 97));
  Object.assign(game.mob.rides[0], point(-91.54, 97));
  game.yaw = Math.PI;
  game.key('KeyH');
  assert(rider.riding);
  game.keys.add('KeyW');
  game.keys.add('ShiftLeft');
  for (let i = 0; i < 127; i++) {
    if (i === 52) game.keys.add('KeyD');
    if (i === 67) game.keys.clear();
    const previous = rider.y;
    game.tick(1 / 60);
    assert(clear(rider) && Math.abs(rider.y - previous) < 0.31);
  }
  assert(rider.z > 108 && clear(game.mob.rides[0]));
}
// A hit right after crowd separation must not park the bike inside the
// first stair. A misplaced bike would immediately dismount the next rider.
{
  const game = new Game(fresh());
  game.start(42);
  const rider = game.player;
  const bike = game.mob.rides[0];
  Object.assign(rider, point(-44.05, -31.96));
  Object.assign(bike, point(-44.05, -31.96));
  const boss = actor('imp', point(-44.05, -30.9), 1);
  boss.act = 'hurt';
  boss.duration = 20;
  game.actors = [rider, boss];
  game.yaw = Math.PI;
  game.key('KeyH');
  game.mob.speed = 10;
  game.keys.add('KeyW');
  game.tick(1 / 60);
  game.keys.clear();
  game.hit(boss, rider, true);
  assert(!rider.riding && clear(bike));
  assert.equal(bike.y, floor(bike.x, bike.z, bike.y));
  game.actors = [rider];
  for (let i = 0; i < 60; i++) game.tick(1 / 60);
  game.keys.add('KeyW');
  for (let i = 0; i < 12; i++) game.tick(1 / 60);
  game.key('KeyH');
  for (let i = 0; i < 30; i++) game.tick(1 / 60);
  assert(rider.riding && clear(rider));
}
console.log('Bridge, underpass and river grades verified');
