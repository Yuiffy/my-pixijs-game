const { Game, fresh, actor, point, catalogue, select, choices, pending, points, has } = require('./sim.cjs');
const assert = require('node:assert/strict');
const seen = new Set();
for (let n = 1; n <= 210; n++) {
  const g = new Game(fresh());
  g.seed = n;
  g.mode = 'raid';
  points(g, 300);
  for (let i = 0; i < 5; i++) {
    const cards = choices(g);
    assert.equal(cards.length, 3);
    assert.equal(new Set(cards.map((c) => c.id)).size, 3);
    for (const t of cards) assert(!has(g, t.id));
    select(g, n % 3);
    seen.add(g.album.stamps[i]);
  }
  assert(!pending(g.album));
}
assert.equal(seen.size, catalogue.length);
function setup(id) {
  const g = new Game(fresh());
  g.mode = 'raid';
  g.album.stamps = [id];
  const p = (g.player = actor('cookie', point(0, 22), 0)),
    b = actor('sui', point(0, 20), 1);
  g.actors = [p, b];
  g.act(b, 'hurt', 20);
  b.tech = 'wave';
  const step = (n) => {
    for (let i = 0; i < n; i++) g.tick(1 / 60);
  };
  return { g, p, b, step };
}
{
  const { g, p, b } = setup(5);
  p.hp = 1;
  g.hit(b, p, false);
  assert(g.album.revived && p.hp === 73);
  p.hp = 1;
  p.immune = 0;
  g.hit(b, p, false);
  assert.equal(g.mode, 'result');
}
{
  const { g, p, b } = setup(12);
  p.bag = 111;
  p.hp = 1;
  g.hit(b, p, false);
  assert.equal(g.save.bank, 44);
}
{
  const { g, p, b, step } = setup(6);
  g.album.shield = 38;
  g.hit(b, p, false);
  assert.equal(p.hp, 145);
  assert.equal(g.album.shield, 17);
  step(930);
  assert.equal(g.album.shield, 38);
}
{
  const { g, p, step } = setup(8);
  p.charge = 0;
  step(121);
  assert.equal(p.charge, 10);
  g.album.stamps = [7];
  p.hp = 10;
  g.key('KeyR');
  step(23);
  assert.equal(p.hp, 108);
}
{
  const { g, p, step } = setup(11);
  g.keys.add('ShiftLeft');
  g.keys.add('KeyS');
  g.captive = 'sui';
  step(54);
  assert.equal(p.stamina, 100);
  assert(p.z > 29.6);
}
{
  const { g, p, b } = setup(2);
  g.hit(p, b, false);
  g.hit(p, b, false);
  assert.equal(b.max - b.hp, 42);
}
console.log(
  'All 15 streetside stamps offered. 1050 drafts, no repeats. Recovery, death, insurance, shield, stamina, damage checked.',
);
