// Deterministic, no browser or save files. Run with node toy/oshi/fans46.cjs.
const assert = require('node:assert/strict');
const {
  Game,
  fresh,
  species,
  supporters,
  title,
  fans,
  practice,
  coach,
  decode,
  actor,
  groundAttacks,
  angle,
  point,
  range,
  visible,
  clear,
  interactDrill,
  mines,
  call,
  piers,
  sailing,
  moves,
  floor,
  nextMove,
  initiate,
  behind,
  finaleTick,
  roster,
} = require('./sim.cjs');

const game = (runs = 0) => new Game({ ...fresh(), runs });
const names = new Set(['脆鲨', '绿冻', '小博兔', '瑞世糖', '旁汀生', '绒绒民']);
assert.deepEqual(
  species.map((k) => supporters[k]),
  ['nana', 'hazel', 'mizuki', 'rhea', 'mofu', 'nagisa'],
);
for (const k of species) assert(roster.includes(supporters[k]), `${k} has no resident to support`);
const identity = (a) => [a.id, a.x, a.y, a.z, a.fan, a.role, a.guard, a.breed, a.max, a.bag, a.wild];
const counters = Object.fromEntries(species.map((k) => [k, 0]));
let slots = 0;
let replaced = 0;
for (let i = 0; i < 512; i++) {
  const g = game(i % 2);
  g.start((i * 0x38ca7169) % 4294967296);
  const mobs = g.actors.filter((a) => a.role === 'imp' && !a.boss && !a.wild);
  const cast = mobs.filter((a) => a.fan);
  const plan = decode(g.ticket);
  const replay = game();
  replay.revisit(plan);
  assert.deepEqual(replay.actors.map(identity), g.actors.map(identity));
  assert.deepEqual(replay.loot, g.loot);
  assert.equal(g.actors.filter((a) => a.boss).length, 1);
  assert(g.actors.some((a) => a.wild === 'xingsha'));
  assert.deepEqual(new Set(cast.map(title)), names);
  assert(cast.length >= mobs.length * 0.5 && cast.length < mobs.length);
  assert.equal(cast.filter((a) => a.fan === 'pup').length, 1);
  for (const a of cast) {
    assert(!roster.includes(a.fan));
    assert.equal(g.actors[a.id], a);
    assert.equal(a.hp, fans[a.fan].hp);
    assert(clear(a, 0.34, 1.49), JSON.stringify(identity(a)));
    assert(Math.abs(a.y - floor(a.x, a.z, a.y)) < 0.51);
    if (!a.guard) assert(range(a, g.player) > (g.first ? 24 : 15));
    counters[a.fan]++;
  }
  slots += mobs.length;
  replaced += cast.length;
}
console.log(
  '512 replay pairs',
  counters,
  'ordinary spawns',
  replaced,
  slots,
  `${((100 * replaced) / slots).toFixed(2)}%`,
);
function drill(fan) {
  const g = new Game(fresh(), () => {
    throw Error('Tried to save in drill');
  });
  practice(g, 'imp', null, fan);
  return g;
}
function step(g, n) {
  for (let i = 0; i < n; i++) {
    g.tick(1 / 60);
    g.events.length = 0;
  }
}
function until(g, predicate, n = 360) {
  for (let i = 0; i < n; i++) {
    if (predicate()) return;
    step(g, 1);
  }
  throw Error(`Unreached state ${JSON.stringify([g.practice?.fan, g.actors[1]?.tech, g.time, g.player.hp])}`);
}
for (const key of species) {
  const g = drill(key);
  const before = JSON.stringify(g.save);
  const a = g.actors[1];
  const p = g.player;
  assert.equal(a.boss, false);
  assert.equal(a.fan, key);
  assert.equal(a.hp, fans[key].hp);
  const opener = nextMove(a);
  until(g, () => a.landed);
  assert.equal(a.tech, opener);
  if (key === 'pup') {
    const d = range(a, p);
    step(g, 62);
    assert(a.escaping > 0 && range(a, p) > d + 1.6);
    assert.equal(p.bag, 0);
  }
  until(g, () => p.hp < p.max);
  if (key === 'sleuth') assert(p.slow > 1.4);
  until(g, () => g.practice.losses === 1, 3900);
  g.key('KeyT');
  assert.equal(g.bursts.length, 0);
  const target = g.actors[1];
  target.hp = 1;
  g.hit(p, target, true);
  assert.equal(g.practice.wins, 1);
  step(g, 96);
  assert.equal(p.bag, 0);
  assert.equal(g.actors[1].hp, fans[key].hp);
  g.key('KeyG');
  step(g, 220);
  assert.equal(p.hp, p.max);
  assert.equal(g.practice.style, 1);
  g.key('KeyG');
  assert.equal(g.practice.style, 0);
  assert.equal(JSON.stringify(g.save), before);
}
for (const key of ['sleuth', 'jelly', 'bunny']) {
  for (const behavior of ['step', 'cancel', 'reset', ...(key === 'bunny' ? [] : ['jump', 'remap', 'react'])]) {
    const g = drill(key);
    const p = g.player;
    const a = g.actors[1];
    until(g, () => g.bursts.length > 0);
    const w = g.bursts[0];
    const { x } = w;
    const { z } = w;
    if (behavior === 'step') {
      g.keys.add(key === 'bunny' ? 'KeyD' : 'KeyS');
    } else if (behavior === 'cancel') {
      a.act = 'out';
    } else if (behavior === 'reset') {
      g.key('KeyT');
    } else {
      if (behavior === 'remap') g.save.jumpMode = 2;
      const keyName = behavior === 'remap' ? 'Z' : '空格';
      until(g, () => coach(g) === `按 ${keyName} 起跳`);
      if (behavior === 'react') step(g, 18);
      assert.equal(coach(g), `按 ${keyName} 起跳`);
      g.key(behavior === 'remap' ? 'KeyZ' : 'Space');
      assert.equal(coach(g), '');
    }
    until(g, () => g.bursts.length === 0);
    assert.equal(p.hp, p.max, `${key} ${behavior}`);
    assert(p.slow <= 0);
    assert.equal(w.x, x);
    assert.equal(w.z, z);
  }
}
for (const key of ['shark', 'bonbon', 'pup']) {
  const g = drill(key);
  const p = g.player;
  const a = g.actors[1];
  until(g, () => ['light', 'heavy'].includes(a.act) && moves[a.tech].wind - a.elapsed < 0.145);
  g.key('KeyF');
  step(g, 17);
  assert.equal(g.practice.parries, 1, `${key} parry`);
  assert.equal(p.hp, p.max);
  assert(a.stun > 0);
  if (key === 'pup') assert(a.escaping <= 0);
}
{
  const g = drill('bunny');
  const a = g.actors[1];
  a.z = g.player.z - 1.5;
  a.cooldown = 0;
  until(g, () => a.act === 'light');
  assert.equal(a.tech, 'glove');
  const test = drill('bunny');
  const b = test.actors[1];
  b.target = 0;
  initiate(b);
  test.yaw = Math.PI;
  assert(behind(test).length > 0);
  Object.assign(test.player, point(0, 80));
  test.strike(b);
  assert.equal(test.bursts.length, 0);
}
{
  const g = drill('bonbon');
  const a = g.actors[1];
  a.yaw = angle(a, g.player);
  g.hit(g.player, a, false);
  assert.equal(a.hp, a.max);
  g.hit(g.player, a, true);
  assert(a.hp < a.max);
  g.key('KeyT');
  const b = g.actors[1];
  b.yaw += Math.PI;
  g.hit(g.player, b, false);
  assert(b.hp < b.max);
}
for (const key of species) {
  const g = game(4);
  g.start(42);
  const a = g.actors.find((b) => b.fan === key);
  const p = g.player;
  const initial = g.save.owned.slice();
  const ore = p.bag;
  a.hp = 1;
  g.hit(p, a, true);
  assert.equal(a.act, 'out');
  assert.equal(p.bag - ore, key === 'pup' ? 38 : 6);
  assert.equal(g.captive, null);
  assert.deepEqual(g.save.owned, initial);
}
{
  const g = game(1);
  g.start(79);
  const p = g.player;
  Object.assign(p, point(piers[0].x, piers[0].z, piers[0].y));
  g.boat.ticket = true;
  assert(call(g));
  sailing(g, 9);
  const arrivals = g.actors.filter((a) => a.guard === 2);
  assert.deepEqual(
    arrivals.map((a) => a.fan),
    ['shark', 'shark', 'shark', 'jelly'],
  );
  assert(arrivals.every((a) => a.hp === 88));
  g.openVault();
  assert.deepEqual(
    g.actors.filter((a) => a.guard === 1).map((a) => a.fan),
    ['bonbon', 'bunny'],
  );
  const n = g.actors.length;
  Object.assign(p, point(mines[0].x, mines[0].z, mines[0].y));
  assert(interactDrill(g));
  assert.equal(g.actors.length, n + 2);
  assert(g.actors.slice(n).every((a) => a.guard === 5 && a.fan));
}
{
  const g = game(1);
  g.start(55);
  Object.assign(g.player, point(-26, -156));
  finaleTick(g, 0.1);
  finaleTick(g, 12);
  const wave = g.actors.filter((a) => a.wave);
  assert.equal(wave.length, 5);
  assert(wave.some((a) => a.chief === '铜鼓将' && !a.fan));
  assert.equal(wave.filter((a) => a.fan).length, 2);
}
{
  const g = drill('sleuth');
  const p = g.player;
  until(g, () => g.bursts.length > 0);
  const w = g.bursts[0];
  const { dx, dz, width } = w.field.tape;
  assert(visible(w, p));
  p.x = w.x - dz * (width + 0.08);
  p.z = w.z + dx * (width + 0.08);
  groundAttacks(g, 1);
  assert.equal(p.hp, p.max);
  const co = actor('imp', point(p.x, p.z), g.actors.length);
  g.actors.push(co);
  g.bursts.push(w);
  p.x = w.x + dx * (w.radius - 0.06);
  p.z = w.z + dz * (w.radius - 0.06);
  groundAttacks(g, 1);
  assert(p.hp < p.max && p.slow > 0);
  assert.equal(co.hp, co.max);
}
// These points straddle a solid street obstacle. A target just behind
// cover must not receive a projectile or a line, even within casting range.
for (const key of ['bunny', 'sleuth']) {
  const g = drill(key);
  const a = g.actors[1];
  const p = g.player;
  Object.assign(a, point(-30, -30));
  Object.assign(p, point(-30, -25));
  assert(clear(a) && clear(p) && !visible(a, p) && range(a, p) === 5);
  a.target = 0;
  a.yaw = angle(a, p);
  initiate(a);
  g.strike(a);
  assert.equal(g.bursts.length, 0);
}
// Along the edge of a building, only shorten the obstructed half.
// Keep the target on the line, despite the shifted rectangle center.
{
  const g = drill('sleuth');
  const a = g.actors[1];
  const p = g.player;
  Object.assign(a, point(-13, -36));
  Object.assign(p, point(-13, -31));
  assert(visible(a, p));
  assert(!clear(point(-11.5, -31), 0.17, 0.65));
  a.yaw = angle(a, p);
  a.target = 0;
  initiate(a);
  g.strike(a);
  const [w] = g.bursts;
  assert(w.x + w.radius < -11.5 && w.x + w.radius > p.x);
  assert(w.x - w.radius < p.x - 3.4);
  groundAttacks(g, 1);
  assert(p.hp < p.max && p.slow > 0);
}
console.log(
  'All six drills and rewards, jumping, remapping, counters, retreat, occlusion, parries, guard, reinforcements, tape bounds and cancellation passed.',
);
