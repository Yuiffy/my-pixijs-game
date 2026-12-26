const assert = require('node:assert/strict');
const {
  Game,
  fresh,
  point,
  appearance,
  initiate,
  wildStrike,
  wildlife,
  foretell,
  groundAttacks,
  clear,
  range,
  decode,
  gravity,
  awaken,
  nextMove,
} = require('./sim.cjs');
const forms = Object.keys(wildlife);
const q = (a) => [a.wild, a.id, a.x, a.y, a.z];
const habitats = Object.fromEntries(forms.map((f) => [f, new Set()]));
for (let i = 0; i < 150; i++) {
  const save = fresh();
  save.runs = i % 2;
  const g = new Game(save);
  g.start((i * 0x26fdad39) >>> 0);
  const enemies = g.actors.filter((a) => a.wild);
  assert(enemies.length >= 6);
  assert(enemies.some((a) => a.wild === 'xingsha'));
  for (const a of enemies) {
    assert(clear(a, 0.42, wildlife[a.wild].height));
    assert.equal(a.role, 'imp');
    assert.equal(appearance(a), a.wild);
    assert.equal(a.boss, false);
    assert.equal(g.actors[a.id], a);
    assert(range(a, g.player) > wildlife[a.wild].range);
    habitats[a.wild].add(a.x + ',' + a.z);
  }
  const h = new Game(fresh());
  h.revisit(decode(g.ticket));
  assert.deepEqual(h.actors.filter((a) => a.wild).map(q), enemies.map(q));
}
for (const key of forms) assert(habitats[key].size >= 2);
function setup(id) {
  const g = new Game(fresh());
  g.start(42);
  const a = g.actors.find((b) => b.wild === id);
  const p = g.player;
  for (const o of g.actors) if (o !== a && o !== p) o.act = 'out';
  const coords = { xingsha: [a.x, a.z + 2], otter: [20, 150], sui: [44, -29.5], manqu: [-113, 81] };
  Object.assign(p, point(...coords[id], a.y));
  a.target = 0;
  a.yaw = Math.atan2(p.x - a.x, a.z - p.z);
  return { p, g, a };
}
for (const id of forms) {
  const { p, g, a } = setup(id);
  const data = wildlife[id];
  a.hp = 1;
  g.hit(p, a, true);
  assert.equal(a.act, 'out');
  assert.equal(p.bag, data.ore);
  assert.equal(g.bonus, data.alloy);
  g.hit(p, a, true);
  assert.equal(p.bag, data.ore);
  assert.equal(g.boss, false);
  assert.equal(g.captive, null);
  const alloy = g.save.alloy;
  g.finish(true, 'ok');
  assert.equal(g.save.alloy, alloy + data.alloy);
  assert(!g.save.owned.length);
  assert(!g.save.boss);
}
{
  const { g, a } = setup('xingsha');
  initiate(a);
  wildStrike(g, a);
  assert.equal(g.bursts.length, 2);
  a.hp = 231;
  awaken(g, a);
  assert.equal(g.bursts.length, 0);
  initiate(a);
  wildStrike(g, a);
  assert.equal(g.bursts.length, 2);
  a.act = 'out';
  groundAttacks(g, 0.01);
  assert.equal(g.bursts.length, 0);
}
for (const reversed of [false, true]) {
  const { p, g, a } = setup('xingsha');
  if (reversed) {
    a.hp = 250;
    awaken(g, a);
    assert.equal(a.phase, 2);
  }
  initiate(a);
  assert.equal(a.tech, 'toll');
  wildStrike(g, a);
  const hp = p.hp;
  p.z = a.z + (reversed ? 2 : 6);
  groundAttacks(g, 0.7);
  assert.equal(hp, p.hp);
  p.z = a.z + (reversed ? 6 : 2);
  groundAttacks(g, 0.91);
  assert.equal(hp, p.hp);
  assert(!g.bursts.length);
}
for (const fps of [30, 60, 144]) {
  const { p, g, a } = setup('xingsha');
  initiate(a);
  wildStrike(g, a);
  const hp = p.hp;
  for (let i = 0; i < fps * 0.91; i++) {
    if (i === Math.ceil(0.29 * fps)) g.key('Space');
    gravity(p, 1 / fps);
    groundAttacks(g, 1 / fps);
  }
  assert.equal(hp, p.hp);
  assert.equal(g.bursts.length, 1);
}
{
  const { p, g, a } = setup('xingsha');
  const hp = p.hp;
  initiate(a);
  wildStrike(g, a);
  groundAttacks(g, 0.66);
  assert.equal(hp - p.hp, 31);
  p.immune = 0;
  p.z = a.z + 6;
  groundAttacks(g, 0.84);
  assert.equal(hp - p.hp, 60);
}
{
  const { p, g, a } = setup('otter');
  initiate(a);
  foretell(g, a, p);
  const hp = p.hp;
  wildStrike(g, a);
  assert(g.bursts.length > 1);
  p.z -= 3;
  p.y = -5.625;
  groundAttacks(g, 2);
  assert.equal(hp, p.hp);
}
{
  const { p, g, a } = setup('sui');
  initiate(a);
  foretell(g, a, p);
  wildStrike(g, a);
  assert.equal(g.bursts.length, 1);
  const hp = p.hp;
  g.key('KeyZ');
  groundAttacks(g, 1);
  assert.equal(hp, p.hp);
  wildStrike(g, a);
  a.act = 'out';
  p.immune = 0;
  groundAttacks(g, 1);
  assert.equal(hp, p.hp);
}
{
  const { a } = setup('manqu');
  assert.equal(nextMove(a), 'pounce');
  initiate(a);
  assert.equal(nextMove(a), 'spring');
  assert(a.cooldown - a.duration < 0.07);
}
console.log('150 seeds, replay, jump, safe rings, staggered strikes, retreat, unique drops and no captures verified');
